import fs from 'fs';
import {Config} from '@remotion/cli/config';

// In the cloud container Remotion can't download its own browser, so use the
// preinstalled one. On any other machine Remotion downloads its browser as usual.
const cloudBrowser = '/opt/pw-browsers/chromium_headless_shell';
if (fs.existsSync(cloudBrowser)) {
  Config.setBrowserExecutable(cloudBrowser);
}
