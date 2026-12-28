import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Share } from "react-native";
import type { Shareable } from "@/lib/api";
import { linkTo } from "@/lib/links";
import { Button, type IconName } from "./ui";

/** The address only opens for who can see it, so it can be sent to anyone. */
export function CopyLink({
  kind,
  id,
  iconOnly,
}: {
  kind: Shareable;
  id: string;
  iconOnly?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Copy
      text={linkTo(kind, id)}
      label={t("share.copyLink")}
      icon="link"
      iconOnly={iconOnly}
    />
  );
}

export function Copy({
  text,
  label,
  icon = "copy",
  iconOnly,
}: {
  text: string;
  label: string;
  icon?: IconName;
  iconOnly?: boolean;
}) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } else await Share.share({ message: text });
    } catch {
      // Without permission, it is still in the address of the page
    }
  };
  return (
    <Button
      iconOnly={iconOnly}
      icon={copied ? "check" : icon}
      label={copied ? t("share.copied") : label}
      onPress={copy}
    />
  );
}
