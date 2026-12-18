import { BotJS } from "@nekodev123/botjs";
import { loadCommands } from "./loader.js";

import { ActivityType, Client as DiscordClient, GatewayIntentBits } from "discord.js"
import { Client as FluxerClient } from "@fluxerjs/core";

import { config } from "dotenv";
import { registerPin } from "./events/pin.js";
import { registerContext } from "./events/context.js";

config();

const args = process.argv.slice(2);
if (args[0] == "sync") {
    console.log("Mode: SyncMode")
} else {
    console.log("Mode: NormalMode")
}

const botClient = new BotJS({
    allowSocialTypes: ["discord", "fluxer"],
    useSlashCommands: true,
    commandPrefix: ["p!", "p?"],
    autoSyncSlashCommands: args[0] == "sync"
})

loadCommands(botClient);
registerPin(botClient);

if (process.env.BOT_TYPE == "discord") {
    const discordClient = new DiscordClient({
        intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
    })

    discordClient.on("clientReady", () => {
        console.log("Ready.")
    
        setInterval(() => {
            discordClient.user?.setActivity({
                type: ActivityType.Custom,
                name: `/pin | ${discordClient.guilds.cache.size}鯖`
            })
        }, 10000)
    })

    botClient.discordClient = discordClient

    registerContext(botClient);

    if (process.env.DISCORD_TOKEN) {
        botClient.login(process.env.BOT_TYPE, process.env.DISCORD_TOKEN)
    } else {
        console.warn("DiscordのTokenがありません。")
    }
} else if (process.env.BOT_TYPE == "fluxer") { // FluxerBot
    const fluxerClient = new FluxerClient({})

    fluxerClient.on("ready", () => {
        console.log("Ready.")
    
        setInterval(() => {
            fluxerClient.user?.setPresence({
                status: 'online',
                customStatus: { text: `p?pin | ${fluxerClient.guilds.size}鯖` },
            });
        }, 10000)
    })

    botClient.fluxerClient = fluxerClient

    if (process.env.FLUXER_TOKEN) {
        botClient.login(process.env.BOT_TYPE, process.env.FLUXER_TOKEN)
    } else {
        console.warn("FluxerのTokenがありません。")
    }
}

process.on("uncaughtException", (error) => {
    console.error("[Fatal] Uncaught Exception:", error);
});

process.on("warning", (warning) => {
    console.warn("[Warning]", warning);
});

process.on("exit", (code) => {
    console.log(`[Process] Exit code: ${code}`);
});
