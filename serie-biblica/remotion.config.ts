import {Config} from "@remotion/cli/config";
Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("swangle");
// En un Mac/PC con GPU usa "angle". En la nube sin GPU: export REMOTION_BROWSER=/opt/pw-browsers/chromium
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
