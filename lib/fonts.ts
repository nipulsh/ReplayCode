import localFont from "next/font/local";

export const roboto = localFont({
  src: [
    {
      path: "../public/Abhaya_Libre,Cinzel,Roboto,Roboto_Mono/Roboto/Roboto-VariableFont_wdth,wght.ttf",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../public/Abhaya_Libre,Cinzel,Roboto,Roboto_Mono/Roboto/Roboto-Italic-VariableFont_wdth,wght.ttf",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-roboto",
  display: "swap",
});
