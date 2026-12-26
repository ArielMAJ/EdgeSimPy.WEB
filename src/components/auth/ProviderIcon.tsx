import AntDesign from "@expo/vector-icons/AntDesign";
import { Image } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Icon } from "@/components/ui";
import { BRANDS, GITHUB_LOGO, GOOGLE_LOGO } from "@/lib/brands";
import type { Provider } from "@/lib/providers";
import { useMode } from "@/lib/theme";

/** Google always has its own colors. Apple and GitHub are only black or white. */
export function ProviderIcon({ provider }: { provider: Provider }) {
  const mode = useMode();
  if (provider === "arta") return <Icon name="log-in" />;
  if (provider === "apple") {
    return <AntDesign name="apple" size={18} color={BRANDS.apple[mode].ink} />;
  }
  if (provider === "github") {
    return (
      <Svg aria-hidden width={18} height={18} viewBox="0 0 24 24">
        <Path d={GITHUB_LOGO} fill={BRANDS.github[mode].ink} />
      </Svg>
    );
  }
  return (
    <Image
      aria-hidden
      source={require("../../../assets/google/logo.png")}
      style={{ width: GOOGLE_LOGO, height: GOOGLE_LOGO }}
    />
  );
}
