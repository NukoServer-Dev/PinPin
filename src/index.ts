import { BotJS } from "@nekodev123/botjs";
import { loadCommands } from "./loader.js";

import { Client as DiscordClient, GatewayIntentBits } from "discord.js"
import { Client as FluxerClient } from "@fluxerjs/core";

import { config } from "dotenv";
import { registerPin } from "./events/pin.js";
import { registerReady } from "./events/ready.js";

config();

const botClient = new BotJS({
    allowSocialTypes: ["discord", "fluxer"],
    useSlashCommands: true,
    commandPrefix: ["p!", "p?"]
})

loadCommands(botClient);
registerPin(botClient);
registerReady(botClient);

if (process.env.BOT_TYPE == "discord") {
    const discordClient = new DiscordClient({
        intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
    })
    
    botClient.discordClient = discordClient

    if (process.env.DISCORD_TOKEN) {
        botClient.login(process.env.BOT_TYPE, process.env.DISCORD_TOKEN)
    } else {
        console.warn("DiscordのTokenが無効です。")
    }
} else if (process.env.BOT_TYPE == "fluxer") { // FluxerBot
    const fluxerClient = new FluxerClient({})

    botClient.fluxerClient = fluxerClient

    if (process.env.FLUXER_TOKEN) {
        botClient.login(process.env.BOT_TYPE, process.env.FLUXER_TOKEN)
    } else {
        console.warn("FluxerのTokenが無効です。")
    }
}

process.on('unhandledRejection', (error) => {
	console.error('Unhandled promise rejection:', error);
});