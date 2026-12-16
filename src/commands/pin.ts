import type { Message as FluxerMessage } from "@fluxerjs/core";
import type { CommandContext, Commands } from "@nekodev123/botjs";
import {
    ActionRowBuilder,
    Message as DiscordMessage,
    MessageFlags,
    ModalBuilder,
    PermissionFlagsBits,
    PermissionsBitField,
    TextInputBuilder,
    TextInputStyle,
} from "discord.js";
import { keyv } from "../lib/db.js";

const commandName = "pin";
const commandData: Commands = {
  name: "pin",
  description: "固定メッセージを作成します。",
  options: [
    {
        name: "text",
        description: "固定するメッセージ内容",
        required: false,
        type: "string"
    }
  ],
  allowSocialType: ["discord", "fluxer"]
}

function buildPinEmbed(content: string) {
    return {
        description: content,
        footer: {
            text: "PinPin 固定メッセージ"
        },
        color: 5763719
    };
}

async function savePinMessage(channel: { id: string; send: (options: any) => Promise<any> }, content: string, socialType: string) {
    const message = await channel.send({
        embeds: [buildPinEmbed(content)]
    });

    await keyv.set(`${channel.id}_${socialType}`, JSON.stringify({
        "messageId": message.id,
        "content": content
    }));

    return message;
}

async function execute(context: CommandContext) {
    const isDiscordSlash = context.source === "slash" && context.socialType === "discord" && context.interaction;

    if (isDiscordSlash && context.interaction) {
        if (!context.interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
            await context.interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "チャンネルの管理権限が必要です。"
            });
            return;
        }

        const channel = context.interaction.channel;
        if (!channel || !("send" in channel) || typeof channel.send !== "function") return;

        const modal = new ModalBuilder()
            .setCustomId(`pin_modal:${channel.id}:${context.interaction.user.id}`)
            .setTitle("固定メッセージを設定");

        const textInput = new TextInputBuilder()
            .setCustomId("pin_text")
            .setLabel("固定するメッセージ内容")
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
            .setMaxLength(2000)
            .setPlaceholder("ここに固定したい内容を入力してください");

        const row = new ActionRowBuilder<TextInputBuilder>().addComponents(textInput);
        modal.addComponents(row);

        await context.interaction.showModal(modal);

        try {
            const submitted = await context.interaction.awaitModalSubmit({
                time: 5 * 60 * 1000,
                filter: (i) =>
                    i.customId === `pin_modal:${channel.id}:${context.interaction!.user.id}` &&
                    i.user.id === context.interaction!.user.id
            });

            const content = submitted.fields.getTextInputValue("pin_text").trim();
            if (!content) {
                await submitted.reply({
                    flags: [MessageFlags.Ephemeral],
                    content: "メッセージ内容を入力してください。"
                });
                return;
            }

            const targetChannel = submitted.channel ?? channel;
            if (!targetChannel || !("send" in targetChannel) || typeof (targetChannel as any).send !== "function") {
                await submitted.reply({
                    flags: [MessageFlags.Ephemeral],
                    content: "このチャンネルでは固定メッセージを送信できません。"
                });
                return;
            }

            await savePinMessage(targetChannel as any, content, context.socialType);

            await submitted.reply({
                embeds: [
                    { title: "固定しました！", description: "このチャンネルに\nメッセージが送信されると\n常に最新に送信されます。", color: 5763719 }
                ],
                flags: [MessageFlags.Ephemeral]
            });
        } catch (err) {
            // Modal submit timed out or interaction became invalid; ignore silently.
            console.warn("[pin] modal submit was not completed:", err);
        }

        return;
    }

    // Message command (Discord/Fluxer) or non-slash fallback
    let hasManageChannels = false;
    if (context.interaction) {
        hasManageChannels = !!context.interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels);
    } else {
        const permissions = context.message.member?.permissions;
        hasManageChannels = typeof permissions === "string"
            ? new PermissionsBitField(BigInt(permissions)).has(PermissionFlagsBits.ManageChannels)
            : !!permissions?.has(PermissionFlagsBits.ManageChannels);
    }

    if (!hasManageChannels) {
        if (context.interaction) {
            await context.interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "チャンネルの管理権限が必要です。"
            });
        } else {
            await (context.message as any).reply("チャンネルの管理権限が必要です。");
        }
        return;
    }

    const text = typeof context.options.text === "string" ? context.options.text.trim() : "";
    if (!text) {
        const usage = "固定する内容を指定してください。\n例: `p?pin 固定したい内容`";
        if (context.interaction) {
            await context.interaction.reply({ flags: [MessageFlags.Ephemeral], content: usage });
        } else {
            await (context.message as any).reply(usage);
        }
        return;
    }

    const channel = (context.interaction?.channel ?? (context.message as any).channel) as any;
    if (!channel || !("send" in channel) || typeof channel.send !== "function") return;

    if (context.interaction) {
        await context.interaction.deferReply();
        await savePinMessage(channel, text, context.socialType);
        await context.interaction.editReply({
            embeds: [
                { title: "固定しました！", description: "このチャンネルに\nメッセージが送信されると\n常に最新に送信されます。", color: 5763719 }
            ]
        });
    } else {
        await savePinMessage(channel, text, context.socialType);
        await (context.message as any).reply({
            embeds: [
                { title: "固定しました！", description: "このチャンネルに\nメッセージが送信されると\n常に最新に送信されます。", color: 5763719 }
            ]
        });
    }
}

export default { commandName, commandData, execute };