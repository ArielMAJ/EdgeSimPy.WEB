import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { AuthField, AuthScreen, TextLink } from "@/components/auth/AuthScreen";
import { OnlyWithEmails } from "@/components/auth/OnlyWithEmails";
import { Button, Text } from "@/components/ui";
import { graphql, mutations } from "@/lib/api";
import { emailWait, useEmailWait } from "@/lib/email-wait";
import { Failed } from "@/components/Toasts";

export default function ForgotPassword() {
  return (
    <OnlyWithEmails>
      <Page />
    </OnlyWithEmails>
  );
}

function Page() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  /** It stays while another one is sent */
  const [sentTo, setSentTo] = useState<string>();
  const wait = useEmailWait("reset", sentTo ?? email);
  const ask = useMutation({
    mutationFn: () => graphql(mutations.requestPasswordReset, { email }),
    onSuccess: () => {
      emailWait.start("reset", email);
      setSentTo(email.trim());
    },
    onError: (error) => emailWait.learn("reset", email, error),
  });
  const submit = () => {
    if (email.trim() && !wait && !ask.isPending) ask.mutate();
  };
  return (
    <AuthScreen title={t("auth.forgot")} subtitle={t("auth.weSendLink")}>
      <>
        <Failed error={ask.error} />
        {sentTo ? (
          <>
            <Text kind="heading">{t("auth.lookAtEmail")}</Text>
            <Text>{t("auth.linkOnWay", { email: sentTo })}</Text>
            <Button
              roomy
              label={t("notice.sendAgain")}
              wait={wait}
              busy={ask.isPending}
              onPress={submit}
            />
          </>
        ) : (
          <>
            <AuthField
              label={t("common.email")}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              onSubmitEditing={submit}
            />
            <Button
              kind="main"
              roomy
              label={t("auth.sendLink")}
              disabled={!email.trim()}
              wait={wait}
              busy={ask.isPending}
              onPress={submit}
            />
          </>
        )}
        <TextLink
          label={t("auth.backToLogIn")}
          onPress={() => router.replace("/login")}
        />
      </>
    </AuthScreen>
  );
}
