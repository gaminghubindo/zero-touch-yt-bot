import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const SUBTITLE_FONT_FAMILY = "SubtitleBold";

void loadFont({
  family: SUBTITLE_FONT_FAMILY,
  url: staticFile("fonts/ArialBlack.ttf"),
  weight: "900",
  style: "normal",
});



