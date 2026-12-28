import {startBridge} from './bridge.mjs';
startBridge().catch(()=>{console.error('Could not load the saved API key. Check .margin-helper.json or MARGIN_ENV_FILE.');process.exitCode=1;});
