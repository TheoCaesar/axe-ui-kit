import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { IMAGE_FITS, IMAGE_RADII, type ImageFit, type ImageRadius } from "@nexa-ui/core";
import { NEXA_IMAGE } from "./image";

// Small pictures in the code, so the stories work offline.
const picture = (sky: string, sun: string, hill: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200"><rect width="320" height="200" fill="${sky}"/><circle cx="230" cy="70" r="28" fill="${sun}"/><path d="M0 160 90 90l70 60 60-40 100 60v30H0z" fill="${hill}"/></svg>`,
  );
const day = picture("#bae6fd", "#fde047", "#4d7c0f");
const night = picture("#1e1b4b", "#e2e8f0", "#1e3a2f");

type Args = {
  src: string;
  darkSrc: string | undefined;
  alt: string;
  ratio: string;
  fit: ImageFit;
  radius: ImageRadius;
  bordered: boolean;
  caption: string | undefined;
};
const meta: Meta<Args> = {
  title: "Components/Image",
  args: {
    src: day,
    darkSrc: undefined,
    alt: "Hills under the sun",
    ratio: "16/9",
    fit: "cover",
    radius: "md",
    bordered: false,
    caption: undefined,
  },
  argTypes: {
    ratio: { control: "inline-radio", options: ["16/9", "4/3", "1/1", "3/4"] },
    fit: { control: "inline-radio", options: IMAGE_FITS },
    radius: { control: "inline-radio", options: IMAGE_RADII },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NEXA_IMAGE] },
    template: `<nexa-image style="width: 360px" [src]="src" [darkSrc]="darkSrc" [alt]="alt" [ratio]="ratio" [fit]="fit"
      [radius]="radius" [bordered]="bordered" [caption]="caption" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const WithACaption: Story = { args: { caption: "The hills behind the village, in May" } };
/** Change the theme in the toolbar: the sun goes down. */
export const LightAndDark: Story = { args: { darkSrc: night, alt: "Hills" } };
export const WhenItFails: Story = { args: { src: "/this-picture-does-not-exist.png" } };
