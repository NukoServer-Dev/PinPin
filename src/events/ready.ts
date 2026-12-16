import type { BotJS } from "@nekodev123/botjs";
import { ActivityType } from "discord.js";

export async function registerReady(client: BotJS) {
    client.on("clientReady", () => {
        console.log("Ready.")

        setInterval(() => {
            if (client.discordClient) {
                client.discordClient?.user?.setActivity({
                    type: ActivityType.Custom,
                    name: "/pin <text>"
                })
            } else if (client.fluxerClient) {
                client.fluxerClient?.user?.setPresence({
                    status: 'online',
                    customStatus: { text: 'p?pin <text>' },
                });
            }
        }, 10000);
    })
}