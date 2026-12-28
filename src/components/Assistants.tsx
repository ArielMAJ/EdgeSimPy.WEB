import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { type Connection, mutations, queries } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { RADIUS, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toasts";
import { Line, MARK } from "./ConnectedAccounts";
import { Copy } from "./CopyLink";
import { Button, Icon, Label, Panel, Row, Text } from "./ui";

/** Assistants, such as Claude, that act for the person. Nothing while it is off. */
export function Assistants() {
  const { request } = useSession();
  const address = useQuery({
    queryKey: ["activeFeatures", "assistantAddress"],
    queryFn: async () =>
      (
        await request<{ assistantAddress: string | null }>(
          queries.assistantAddress
        )
      ).assistantAddress,
  });
  return address.data ? <Connections address={address.data} /> : null;
}

function Connections({ address }: { address: string }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { request } = useSession();
  const connections = useQuery({
    queryKey: ["connections"],
    queryFn: async () =>
      (await request<{ connections: Connection[] }>(queries.connections))
        .connections,
  });
  return (
    <Panel>
      <View style={{ gap: 2 }}>
        <Label
          kind="heading"
          tip={{ title: t("assistants.title"), text: t("assistants.tip") }}
        >
          {t("assistants.title")}
        </Label>
        <Text tone="muted">{t("assistants.text")}</Text>
      </View>
      <Row
        gap={10}
        style={{
          paddingLeft: 12,
          borderRadius: RADIUS.control,
          backgroundColor: theme.sunken,
        }}
      >
        <Text selectable style={{ flex: 1 }}>
          {address}
        </Text>
        <Copy text={address} label={t("assistants.copy")} iconOnly />
      </Row>
      {connections.error && (
        <Text tone="muted">{connections.error.message}</Text>
      )}
      {!!connections.data?.length && (
        <View style={{ marginBottom: -12 }}>
          {connections.data.map((connection) => (
            <One key={connection.id} connection={connection} />
          ))}
        </View>
      )}
    </Panel>
  );
}

function One({ connection }: { connection: Connection }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { request } = useSession();
  const queryClient = useQueryClient();
  const { id, name, goesTo, canChange, usedAt } = connection;
  const end = useMutation({
    mutationFn: () => request(mutations.endConnection, { id }),
    onSuccess: () => {
      toast.show(t("assistants.ended", { name }), "info");
      return queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
    onError: (problem) => toast.show(problem.message),
  });
  const access = t(canChange ? "assistants.canChange" : "assistants.onlyReads");
  const used = usedAt
    ? t("assistants.used", { date: shortDate(usedAt) })
    : t("assistants.neverUsed");
  return (
    <Line
      name={name}
      mark={
        <View
          style={{
            width: MARK,
            height: MARK,
            borderRadius: RADIUS.control + 3,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.sunken,
          }}
        >
          <Icon name="message-square" color={theme.muted} size={18} />
        </View>
      }
      isOn
      state={access}
      why={`${goesTo}. ${used}`}
    >
      <Button
        label={t("assistants.end")}
        spoken={t("assistants.endThis", { name })}
        busy={end.isPending}
        onPress={() => end.mutate()}
      />
    </Line>
  );
}
