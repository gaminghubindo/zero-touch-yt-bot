import {
  Composition,
  Still,
  type CalculateMetadataFunction,
} from "remotion";
import { ConceptCShort } from "./compositions/ConceptCShort";
import { EpisodeCover } from "./compositions/EpisodeCover";
import { IllustratedStoryShort } from "./compositions/IllustratedStoryShort";
import { StickmanBoxyShort } from "./compositions/StickmanBoxyShort";
import type { EpisodeProps } from "./types/episode";

const calculateShortMetadata: CalculateMetadataFunction<EpisodeProps> = ({
  props,
}) => {
  const fps = 30;
  const durationInFrames = Math.max(
    90,
    Math.ceil((props.durationInMs / 1000) * fps),
  );
  return {
    durationInFrames,
    fps,
    width: 1080,
    height: 1920,
    defaultOutName: props.id,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ConceptCShort"
        component={ConceptCShort}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateShortMetadata}
        defaultProps={{
          id: "preview-sample",
          title: "Kedip Sekali = 100 Ribu, Tapi Barang Hilang!",
          description: "Preview sample episode",
          tags: ["Shorts", "CeritaAnimasi"],
          durationInMs: 8000,
          audioSrc: "",
          bgmSrc: "",
          voiceVolume: 1,
          bgmVolume: 0.14,
          sfxCues: [],
          words: [
            { text: "Setiap", startMs: 0, endMs: 450, highlight: "none", icon: "none" },
            { text: "kedip,", startMs: 450, endMs: 1000, highlight: "yellow", icon: "eye" },
            { text: "utangmu", startMs: 1000, endMs: 1650, highlight: "none", icon: "none" },
            { text: "lunas", startMs: 1650, endMs: 2300, highlight: "yellow", icon: "coin" },
            { text: "100", startMs: 2300, endMs: 2800, highlight: "yellow", icon: "none" },
            { text: "ribu...", startMs: 2800, endMs: 3600, highlight: "yellow", icon: "none" },
            { text: "tapi", startMs: 3600, endMs: 4200, highlight: "none", icon: "question" },
            { text: "kamarmu", startMs: 4200, endMs: 5000, highlight: "none", icon: "none" },
            { text: "HILANG!", startMs: 5000, endMs: 7800, highlight: "red", icon: "alert" },
          ],
          scenes: [
            {
              id: "preview-bedroom",
              startMs: 0,
              endMs: 4500,
              environment: "bedroom",
              lighting: "day",
              camera: { preset: "medium", panX: 0.2, zoomOffset: -0.2 },
              hudBadge: {
                label: "UTANG",
                value: "Rp 5.000.000",
                accentColor: "#FFE600",
              },
              characters: [
                {
                  id: "mc",
                  x: 0,
                  z: 0.2,
                  shirtColor: "#7c3aed",
                  pantsColor: "#1e293b",
                  expression: "wide_grin",
                  action: "blink_fast",
                },
              ],
              props: [
                { id: "bed", type: "bed", x: -2.2, y: 0, z: -1.4, rotY: 0.2 },
                { id: "tv", type: "tv", x: 2.1, y: 0, z: -1.8, rotY: -0.35, disappearAtMs: 3200 },
                { id: "coin", type: "coin", x: 0.9, y: 1.5, z: 0.5, spin: true },
              ],
            },
            {
              id: "preview-panic",
              startMs: 4500,
              endMs: 8000,
              environment: "bedroom",
              lighting: "neon_red",
              camera: { preset: "low_angle", shake: 0.03, panX: 0.08 },
              hudBadge: {
                label: "SISA BARANG",
                value: "0",
                accentColor: "#FF3B30",
              },
              characters: [
                {
                  id: "mc",
                  x: 0,
                  z: 0.2,
                  shirtColor: "#7c3aed",
                  pantsColor: "#1e293b",
                  expression: "panic",
                  action: "panic_shake",
                },
              ],
              props: [],
            },
          ],
        }}
      />
      <Composition
        id="IllustratedStoryShort"
        component={IllustratedStoryShort}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateShortMetadata}
        defaultProps={{
          id: "illustrated-preview",
          composition: "IllustratedStoryShort",
          seriesBadge: "CAHAYA DI UJUNG GANG • PART 1/4",
          title: "Preview Illustrated Story",
          description: "Preview",
          tags: ["Shorts"],
          durationInMs: 8000,
          audioSrc: "",
          bgmSrc: "",
          voiceVolume: 1,
          bgmVolume: 0.058,
          sfxCues: [],
          words: [],
          scenes: [],
        }}
      />
      <Composition
        id="StickmanBoxyShort"
        component={StickmanBoxyShort}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateShortMetadata}
        defaultProps={{
          id: "stickman-preview",
          composition: "StickmanBoxyShort",
          seriesBadge: "GEROBAK SERIBU • PART 1/3",
          title: "Preview Stickman Story",
          description: "Preview",
          tags: ["Shorts"],
          durationInMs: 8000,
          audioSrc: "",
          bgmSrc: "",
          voiceVolume: 1,
          bgmVolume: 0.052,
          sfxCues: [],
          words: [],
          scenes: [],
        }}
      />
      <Still
        id="EpisodeCover"
        component={EpisodeCover}
        width={1080}
        height={1920}
        defaultProps={{
          line1: "KEDIP DAPAT UANG,",
          line2: "TAPI BARANG",
          line3: "HILANG!",
          shirtColor: "#7c3aed",
        }}
      />
    </>
  );
};
