import type { Message as FluxerMessage } from "@fluxerjs/core";
import type { CommandContext, Commands } from "@nekodev123/botjs";
import { Message as DiscordMessage, MessageFlags, PermissionFlagsBits, PermissionsBitField } from "discord.js";
import { keyv } from "../lib/db.js";

const commandName = "unpin";
const commandData: Commands = {
  name: "unpin",
  description: "固定メッセージを削除します。",
  allowSocialType: ["discord", "fluxer"],
  options: []
}

async function execute(context: CommandContext) {
    if (context.interaction) {
        if (!context.interaction.guildId) {
            await context.interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "このコマンドはサーバーで実行してください。"
            });
            return;
        }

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

        await keyv.delete(`${channel.id}_${context.socialType}`)
    } else {
        if (!context.message.guildId) {
            await context.message.reply({
                content: "このコマンドはサーバーで実行してください。"
            });
            return;
        }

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

        await keyv.delete(`${channel.id}_${context.socialType}`)
    }

    if (context.interaction) {
        await context.interaction.editReply({
            embeds: [
                { title: "固定を解除しました！", description: "固定していたメッセージは\n任意で削除してください。", color: 5763719 }
            ]
        })
    } else {
        await context.message.reply({
            embeds: [
                { title: "固定を解除しました！", description: "固定していたメッセージは\n任意で削除してください。", color: 5763719 }
            ]
        })
    }
}

export default { commandName, commandData, execute };