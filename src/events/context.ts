import { ApplicationCommandType, MessageFlags, PermissionFlagsBits } from "discord.js";
import type { BotJS } from "@nekodev123/botjs";
import { savePinMessage } from "../lib/pin.js";

const CONTEXT_COMMAND_NAME = "メッセージを固定";

export async function registerContext(client: BotJS) {
    const discordClient = client.discordClient;
    if (!discordClient) return;

    discordClient.once("clientReady", async () => {
        try {
            const res = await discordClient.application?.commands.create({
                name: CONTEXT_COMMAND_NAME,
                type: ApplicationCommandType.Message,
                default_member_permissions: PermissionFlagsBits.ManageChannels.toString(),
            });
            console.log(res)
            console.log(`${CONTEXT_COMMAND_NAME}を登録しました。`);
        } catch (error) {
            console.error("登録失敗: ", error);
        }
    });

    discordClient.on("interactionCreate", async (interaction) => {
        if (!interaction.isMessageContextMenuCommand()) return;
        if (interaction.commandName !== CONTEXT_COMMAND_NAME) return;

        if (!interaction.guildId) {
            await interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "このコマンドはサーバーで実行してください。",
            });
            return;
        }

        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
            await interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "チャンネルの管理権限が必要です。",
            });
            return;
        }

        const channel = interaction.channel;
        if (!channel || !("send" in channel) || typeof channel.send !== "function") {
            await interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "このチャンネルでは固定メッセージを送信できません。",
            });
            return;
        }

        const targetMessage = interaction.targetMessage;
        const content = targetMessage?.content?.trim();

        if (!content) {
            await interaction.reply({
                flags: [MessageFlags.Ephemeral],
                content: "このメッセージには固定できるテキストがありません。",
            });
            return;
        }

        await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

        try {
            await savePinMessage(channel as any, content, "discord");
            await interaction.editReply({
                embeds: [
                    {
                        title: "固定しました！",
                        description: "このチャンネルで\nメッセージが送信されるたびに\n常に最新で再送信します。",
                        color: 5763719,
                    },
                ],
            });
        } catch (error) {
            console.error("[context] Failed to pin message from context command:", error);
            await interaction.editReply({
                content: "固定メッセージの設定に失敗しました。",
            });
        }
    });
}
