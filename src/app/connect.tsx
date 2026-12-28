import { useMutation, useQuery } from "@tanstack/react-query";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Button, Loading, Notice, Panel, Text, Toggle } from "@/components/ui";
import { type ConnectionRequest, mutations, queries } from "@/lib/api";
import { connectRequest } from "@/lib/connect-request";
import { useCurrentUser } from "@/lib/data";
import { leaveForGood } from "@/lib/leave";
import { returnTo } from "@/lib/return-to";
import { useSession } from "@/lib/session";

/** An assistant, such as Claude, asks to use the account of who is here. */
export default function Connect() {
  const [secret] = useState(connectRequest.take);
  const { token } = useSession();
  if (token === undefined) return null;
  return token === null ? <LogInFirst /> : <Request secret={secret} />;
}

function LogInFirst() {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    returnTo.save("/connect", null);
    setSaved(true);
  }, []);
  return saved ? <Redirect href="/login" /> : null;
}

function Request({ secret }: { secret: string | null }) {
  const { t } = useTranslation();
  const { request } = useSession();
  const user = useCurrentUser().data;
  const [canChange, setCanChange] = useState(true);
  const asked = useQuery({
    queryKey: ["connectionRequest", secret],
    enabled: !!secret,
    retry: false,
    staleTime: Infinity,
    queryFn: async () =>
      (
        await request<{ connectionRequest: ConnectionRequest }>(
          queries.connectionRequest,
          { request: secret }
        )
      ).connectionRequest,
  });
  const answer = useMutation({
    mutationFn: async (agrees: boolean) =>
      (
        await request<{ answerConnection: string }>(
          mutations.answerConnection,
          {
            request: secret,
            agrees,
            canChange: agrees && canChange && !!asked.data?.canChange,
          }
        )
      ).answerConnection,
    onSuccess: (address) => {
      connectRequest.forget();
      leaveForGood(address);
    },
  });
  const problem = secret ? asked.error?.message : t("connect.noRequest");
  if (answer.isSuccess) {
    return (
      <AuthScreen title={t("connect.title")}>
        <Notice tone="muted">{t("connect.done")}</Notice>
      </AuthScreen>
    );
  }
  return (
    <AuthScreen
      title={t("connect.title")}
      subtitle={asked.data && t("connect.text", { name: asked.data.name })}
    >
      {problem && <Notice>{problem}</Notice>}
      {!asked.data && !problem && <Loading label={t("connect.loading")} />}
      {asked.data && (
        <>
          <Panel>
            <Detail
              label={t("connect.destination")}
              value={asked.data.goesTo}
            />
            <Detail label={t("connect.account")} value={user?.email ?? ""} />
            {asked.data.canChange && (
              <Toggle
                label={t("connect.allowChanges")}
                tip={{
                  title: t("connect.allowChanges"),
                  text: t("connect.allowChangesTip"),
                }}
                value={canChange}
                onChange={setCanChange}
              />
            )}
          </Panel>
          <Text kind="small" tone="muted">
            {t("connect.onlyYours")}
          </Text>
          {answer.error && <Notice>{answer.error.message}</Notice>}
          <Button
            kind="main"
            roomy
            label={t("connect.allow")}
            disabled={answer.isPending && !answer.variables}
            busy={answer.isPending && answer.variables}
            onPress={() => answer.mutate(true)}
          />
          <Button
            roomy
            label={t("connect.refuse")}
            disabled={answer.isPending}
            onPress={() => answer.mutate(false)}
          />
        </>
      )}
    </AuthScreen>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text kind="small" tone="muted">
        {label}
      </Text>
      <Text kind="strong">{value}</Text>
    </View>
  );
}
