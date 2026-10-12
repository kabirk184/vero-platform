import * as React from "react";

declare global {
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        "model-viewer": React.DetailedHTMLProps<
          React.HTMLAttributes<HTMLElement> & {
            src?: string;
            "ios-src"?: string;
            alt?: string;
            ar?: boolean;
            "ar-modes"?: string;
            "ar-scale"?: "auto" | "fixed";
            "ar-placement"?: "floor" | "wall";
            "camera-controls"?: boolean;
            "touch-action"?: string;
            "xr-environment"?: boolean;
            "auto-rotate"?: boolean;
            "rotation-per-second"?: string;
            "shadow-intensity"?: string | number;
            "shadow-softness"?: string | number;
            exposure?: string | number;
            poster?: string;
            loading?: "auto" | "lazy" | "eager";
            reveal?: "auto" | "interaction" | "manual";
            "camera-orbit"?: string;
            "min-camera-orbit"?: string;
            "max-camera-orbit"?: string;
            "field-of-view"?: string;
            "min-field-of-view"?: string;
            "max-field-of-view"?: string;
            "interaction-prompt"?: "auto" | "when-focused" | "none";
            "interpolation-decay"?: string | number;
            "environment-image"?: string;
            "ar-status"?: string;
            "ar-tracking"?: string;
            "disable-tap"?: boolean;
            "disable-zoom"?: boolean;
            "disable-pan"?: boolean;
          },
          HTMLElement
        >;
      }
    }
  }

  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          "ios-src"?: string;
          alt?: string;
          ar?: boolean;
          "ar-modes"?: string;
          "ar-scale"?: "auto" | "fixed";
          "ar-placement"?: "floor" | "wall";
          "camera-controls"?: boolean;
          "touch-action"?: string;
          "xr-environment"?: boolean;
          "auto-rotate"?: boolean;
          "rotation-per-second"?: string;
          "shadow-intensity"?: string | number;
          "shadow-softness"?: string | number;
          exposure?: string | number;
          poster?: string;
          loading?: "auto" | "lazy" | "eager";
          reveal?: "auto" | "interaction" | "manual";
          "camera-orbit"?: string;
          "min-camera-orbit"?: string;
          "max-camera-orbit"?: string;
          "field-of-view"?: string;
          "min-field-of-view"?: string;
          "max-field-of-view"?: string;
          "interaction-prompt"?: "auto" | "when-focused" | "none";
          "interpolation-decay"?: string | number;
          "environment-image"?: string;
          "ar-status"?: string;
          "ar-tracking"?: string;
          "disable-tap"?: boolean;
          "disable-zoom"?: boolean;
          "disable-pan"?: boolean;
        },
        HTMLElement
      >;
    }
  }
}

export {};
