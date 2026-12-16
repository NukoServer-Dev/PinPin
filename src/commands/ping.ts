import type { CommandContext, Commands } from "@nekodev123/botjs";

const commandName = "ping";
const commandData: Commands = {
  name: "ping",
  description: "Pingを測定します。",
  options: [],
  allowSocialType: ["discord", "fluxer"]
}

async function execute(context: CommandContext) {
    if (context.interaction) {
        await context.interaction.deferReply();
    }

    if (context.interaction) {
        await context.interaction.editReply({
            content: "🏓Pong!"
        })
    } else {
        await context.message.reply(`🏓Pong!`)
    }
}

export default { commandName, commandData, execute };