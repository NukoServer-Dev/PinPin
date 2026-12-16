import type { Message as FluxerMessage } from "@fluxerjs/core";
import type { CommandContext, Commands } from "@nekodev123/botjs";
import { Message as DiscordMessage, MessageFlags, PermissionFlagsBits, PermissionsBitField } from "discord.js";
import { keyv } from "../lib/db.js";

const commandName = "pin";
const commandData: Commands = {
  name: "pin",
  description: "固定メッセージを作成します。",
  options: [
    {
        name: "text",
        description: "固定するメッセージ内容",
        required: true,
        type: "string"
    }
  ],
  allowSocialType: ["discord", "fluxer"]
}

async function execute(context: CommandContext) {
    let message: DiscordMessage | FluxerMessage

    if (context.interaction) {
        if (!context.interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
            await context.interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "チャンネルの管理権限が必要です。"
            })
            return;
        }

        await context.interaction.deferReply();

        const channel = context.interaction.channel;
        if (!channel || !("send" in channel) || typeof channel.send !== "function") return;
        message = await channel.send({
            embeds: [
                {
                    description: context.options.text as string,
                    footer: {
                        text: "PinPin 固定メッセージ"
                    },
                    color: 5763719
                }
            ]
        })

        await keyv.set(`${channel.id}_${context.socialType}`, JSON.stringify({
            "messageId": message.id,
            "content": context.options.text as string
        }))
    } else {
        const permissions = context.message.member?.permissions;
        const hasManageChannels = typeof permissions === "string"
            ? new PermissionsBitField(BigInt(permissions)).has(PermissionFlagsBits.ManageChannels)
            : permissions?.has(PermissionFlagsBits.ManageChannels);
        if (!hasManageChannels) {
            await context.message.reply("チャンネルの管理権限が必要です。");
            return;
        }

        const channel = context.message.channel;
        if (!channel || !("send" in channel) || typeof channel.send !== "function") return;
        message = await channel.send({
            embeds: [
                {
                    description: context.options.text as string,
                    footer: {
                        text: "PinPin 固定メッセージ"
                    },
                    color: 5763719
                }
            ]
        })

        await keyv.set(`${channel.id}_${context.socialType}`, JSON.stringify({
            "messageId": message.id,
            "content": context.options.text as string
        }))
    }

    if (context.interaction) {
        await context.interaction.editReply({
            embeds: [
                { title: "固定しました！", description: "このチャンネルに\nメッセージが送信されると\n常に最新に送信されます。", color: 5763719 }
            ]
        })
    } else {
        await context.message.reply({
            embeds: [
                { title: "固定しました！", description: "このチャンネルに\nメッセージが送信されると\n常に最新に送信されます。", color: 5763719 }
            ]
        })
    }
}

export default { commandName, commandData, execute };