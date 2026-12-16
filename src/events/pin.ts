import type { Message as FluxerMessage } from "@fluxerjs/core";
import { Collection } from "discord.js";
import type { BotJS } from "@nekodev123/botjs";
import { keyv } from "../lib/db.js";

import { setTimeout as sleep } from 'node:timers/promises';

export const processPins = new Collection();

export async function registerPin(client: BotJS) {
    // Fluxer版
    client.on("messageCreate", async (message: FluxerMessage) => {
        if (message.author.bot) return;

        if (message.content.startsWith("p!")) return;
        if (message.content.startsWith("p?")) return;

        if (!message.channel || !("send" in message.channel) || typeof message.channel.send !== "function") return;

        const pinData = await keyv.get(`${message.channel.id}_${process.env.BOT_TYPE}`);
        if (!pinData) return;

        if (processPins.get(message.channel.id + "_" + process.env.BOT_TYPE)) return;

        const pinJson = JSON.parse(pinData);

        processPins.set(message.channel.id + "_" + process.env.BOT_TYPE, "1")

        await sleep(5000);

        try {
            const fetchMessage = await message.channel?.messages.fetch(pinJson.messageId);
            await fetchMessage?.delete();
        } catch {}

        const messagePin = await message.channel.send({
            embeds: [
                {
                    description: pinJson.content as string,
                    footer: {
                        text: "PinPin 固定メッセージ"
                    },
                    color: 5763719
                }
            ]
        })

        await keyv.set(`${message.channel.id}_${process.env.BOT_TYPE}`, JSON.stringify({
            "messageId": messagePin.id,
            "content": pinJson.content
        }))

        processPins.delete(message.channel.id + "_" + process.env.BOT_TYPE)
    })
}