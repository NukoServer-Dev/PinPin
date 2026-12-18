import type { CommandContext, Commands } from "@nekodev123/botjs";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

const commandName = "help";
const commandData: Commands = {
  name: "help",
  description: "Botの使い方を表示します。",
  options: [],
  allowSocialType: ["discord", "fluxer"]
}

async function execute(context: CommandContext) {
    if (context.interaction) {
        await context.interaction.deferReply();
    }

    if (context.interaction) {
        await context.interaction.editReply({
            embeds: [
                {
                    title: "📍PinPinの使い方",
                    description: `\`/pin <text>\` メッセージをピン留めします。
\`/unpin <text>\` ピン留めを解除します。
\`/ping\` Botが動いているかを確認します。
\`/help\` PinPinの使い方を表示します。
\`メッセージを固定\` 送信したメッセージをピン留めします。`, color: 5793266
                }
            ],
            components: [{
                type: 1,
                components: [{
                    type: 2,
                    label: "ぬこぬこサーバー",
                    url: "https://nuko-server.xyz",
                    style: ButtonStyle.Link
                }]
            }]
        })
    } else {
        await context.message.reply({
            embeds: [
                {
                    title: "📍PinPinの使い方",
                    description: `\`p?pin <text>\` メッセージをピン留めします。
\`p?unpin <text>\` ピン留めを解除します。
\`p?ping\` Botが動いているかを確認します。
\`p?help\` PinPinの使い方を表示します。`, color: 5793266
                }
            ]
        })
    }
}

export default { commandName, commandData, execute };