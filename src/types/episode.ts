export type PixelIconType =
  | "none"
  | "question"
  | "alert"
  | "coin"
  | "clock"
  | "eye"
  | "door"
  | "fire"
  | "heart"
  | "skull";

export type WordHighlight = "none" | "yellow" | "red" | "cyan" | "green";

export type WordTiming = {
  readonly text: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly highlight?: WordHighlight;
  readonly icon?: PixelIconType;
  readonly tiltDeg?: number;
};

export type EnvironmentType =
  | "bedroom"
  | "street"
  | "market"
  | "void_room"
  | "kitchen"
  | "office"
  | "rooftop"
  | "station"
  | "village"
  | "forest";

export type LightingPreset =
  | "day"
  | "dusk"
  | "night"
  | "amber"
  | "neon_red"
  | "sad_blue";

export type ParticlePreset = "none" | "rain" | "sparkles" | "embers" | "dust" | "snow";

export type CameraPreset =
  | "wide"
  | "medium"
  | "low_angle"
  | "close_face"
  | "close_prop"
  | "overhead";

export type CameraMotion =
  | "drift"
  | "dolly_in"
  | "dolly_out"
  | "orbit"
  | "crash_zoom";

export type CharacterVariant =
  | "adult"
  | "teen"
  | "toddler"
  | "elderly"
  | "dog"
  | "cat"
  | "bird";

export type CharacterExpression =
  | "neutral"
  | "smile"
  | "shock"
  | "panic"
  | "smug"
  | "sad"
  | "cry"
  | "angry"
  | "wide_grin";

export type CharacterAction =
  | "idle"
  | "walk"
  | "blink_fast"
  | "panic_shake"
  | "jump"
  | "kneel"
  | "wave"
  | "rage_shake"
  | "point"
  | "cry_heaving"
  | "heartbreak"
  | "scream_rage"
  | "reach_out"
  | "sneak"
  | "pet_sit";

export type BlockyCharacterSpec = {
  readonly id: string;
  readonly variant?: CharacterVariant;
  readonly x: number;
  readonly y?: number;
  readonly z: number;
  readonly rotY?: number;
  readonly shirtColor: string;
  readonly pantsColor: string;
  readonly skinColor?: string;
  readonly hairColor?: string;
  readonly glasses?: boolean;
  readonly hatColor?: string;
  readonly expression: CharacterExpression;
  readonly action?: CharacterAction;
  readonly scale?: number;
  readonly overheadText?: string;
  readonly overheadColor?: string;
};

export type PropType =
  | "bed"
  | "desk"
  | "tv"
  | "door"
  | "poster"
  | "sandal"
  | "coin"
  | "coin_pile"
  | "timer_box"
  | "red_button"
  | "jar"
  | "chest"
  | "lamp"
  | "chair"
  | "sign"
  | "briefcase"
  | "traffic_light"
  | "street_lamp"
  | "phone"
  | "mirror"
  | "hourglass"
  | "rug"
  | "bookshelf"
  | "couch"
  | "bench"
  | "tree"
  | "train"
  | "airplane_wing";

export type ScenePropSpec = {
  readonly id: string;
  readonly type: PropType;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotY?: number;
  readonly scale?: number;
  readonly color?: string;
  readonly label?: string;
  readonly disappearAtMs?: number;
  readonly appearAtMs?: number;
  readonly spin?: boolean;
};

export type CameraConfig = {
  readonly preset: CameraPreset;
  readonly motion?: CameraMotion;
  readonly targetX?: number;
  readonly targetY?: number;
  readonly targetZ?: number;
  readonly zoomOffset?: number;
  readonly panX?: number;
  readonly shake?: number;
};

export type SceneBlock = {
  readonly id: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly environment: EnvironmentType;
  readonly lighting: LightingPreset;
  readonly particles?: ParticlePreset;
  readonly flashAtStart?: boolean;
  readonly imageSrc?: string;
  readonly speaker?: string;
  readonly speakerColor?: string;
  readonly camera: CameraConfig;
  readonly characters: readonly BlockyCharacterSpec[];
  readonly props: readonly ScenePropSpec[];
  readonly hudBadge?: {
    readonly label: string;
    readonly value: string;
    readonly accentColor?: string;
  };
};

export type SfxCue = {
  readonly file: string;
  readonly atMs: number;
  readonly volume?: number;
};

export type AudioTrackCue = {
  readonly src: string;
  readonly atMs: number;
  readonly durationMs: number;
  readonly volume?: number;
};

export type EpisodeProps = {
  readonly id: string;
  readonly composition?: string;
  readonly seriesBadge?: string;
  readonly title: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly durationInMs: number;
  readonly audioSrc: string;
  readonly audioTracks?: readonly AudioTrackCue[];
  readonly bgmSrc: string;
  readonly voiceVolume?: number;
  readonly bgmVolume?: number;
  readonly words: readonly WordTiming[];
  readonly scenes: readonly SceneBlock[];
  readonly sfxCues: readonly SfxCue[];
};
