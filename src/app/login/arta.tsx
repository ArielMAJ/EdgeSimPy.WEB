import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AskForMore, isAboutLimits } from "@/components/AskForMore";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { ProveIt } from "@/components/auth/ProveIt";
import { Button, Loading, Notice } from "@/components/ui";
import { graphql, mutations } from "@/lib/api";
import { goToArta, takeArtaReturn, type Pending } from "@/lib/arta";
import { useLoginOptions } from "@/lib/data";
import { leaveForGood } from "@/lib/leave";
import { NAMES } from "@/lib/providers";
import { useSession } from "@/lib/session";
import { toast } from "@/lib/toasts";

interface Answer {
  login: { accessToken: string } | null;
  ticket: string | null;
  email: string | null;
  ways: string[] | null;
}

/** Where ARTA, Google, Apple and GitHub come back to. */
export default function BackFromArta() {
  const { t } = useTranslation();
  const [{ provider, isNew, input, gaveUp, failed, connecting, pending }] =
    useState(takeArtaReturn);
  const who = NAMES[provider];
  const { token, account, enter } = useSession();

  const finish = useCallback(
    async (login: { accessToken: string }) => {
      await enter(login.accessToken);
      // The one that was waiting, when another login showed that the account is theirs
      const joined = NAMES[pending?.provider ?? provider];
      if (connecting !== null || pending)
        toast.show(t("arta.connected", { who: joined }), "info");
      // The login page knows where the person was
      router.replace(connecting === null ? "/login" : "/account");
    },
    [connecting, enter, pending, provider, t]
  );

  const isRead = token !== undefined;
  // Someone else logged in here in the meantime
  const isOther = connecting !== null && isRead && account !== connecting;
  // A query and not a mutation, so it runs by itself and only once for each code
  const opening = useQuery({
    queryKey: ["openWithArta", input?.code],
    enabled: !!input && isRead && !isOther,
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    queryFn: async () => {
      if (pending) {
        const { connectArta } = await graphql<{
          connectArta: { accessToken: string };
        }>(mutations.connectArta, { ticket: pending.ticket, input });
        await finish(connectArta);
        return null;
      }
      const { openWithArta } = await graphql<{ openWithArta: Answer }>(
        mutations.openWithArta,
        { input },
        connecting === null ? null : token
      );
      if (openWithArta.login) await finish(openWithArta.login);
      return openWithArta;
    },
  });
  const options = useLoginOptions();
  useEffect(() => {
    if (!isNew || !isRead || !options) return;
    const toLogin = () => router.replace("/login");
    if (token || !options.arta) toLogin();
    else goToArta("arta", options.arta, null, leaveForGood).catch(toLogin);
  }, [isNew, isRead, !options]);

  const problem = gaveUp
    ? t("arta.gaveUp", { who })
    : failed
      ? t("arta.failed", { who })
      : (!input && !isNew) || isOther
        ? t("arta.beginAgain")
        : opening.error?.message;
  const back = () =>
    router.replace(connecting !== null && token ? "/account" : "/login");

  const found = opening.data;
  const waiting: Pending | null = found?.ticket
    ? {
        ticket: found.ticket,
        email: found.email ?? "",
        ways: found.ways ?? ["password"],
        provider,
      }
    : pending;
  // Back from the other login, and it didn't show that the account is theirs
  if (waiting && !isOther && (waiting !== pending || problem)) {
    return (
      <ProveIt
        pending={waiting}
        connecting={connecting}
        problem={problem}
        onDone={finish}
        onBack={back}
      />
    );
  }
  return (
    <AuthScreen title={t("arta.title", { who })}>
      {problem ? (
        <>
          <Notice tone={gaveUp ? "late" : undefined}>{problem}</Notice>
          {isAboutLimits(opening.error) && <AskForMore what="account" />}
          <Button kind="main" roomy label={t("arta.back")} onPress={back} />
        </>
      ) : (
        <Loading label={t("arta.opening")} />
      )}
    </AuthScreen>
  );
}
