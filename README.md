# BotJS-Example
BotJSのサンプルコード集

## 各解説
### BotJSのオプション
```js
const botClient = new BotJS({
    allowSocialTypes: ["discord", "fluxer"], // 許可するSNS
    useSlashCommands: true, // discordでスラッシュコマンドのみを使用するか
    commandPrefix: ["?"] // Prefixコマンドで使うPrefix
})
```
### 各クライアント
```js
if (process.env.BOT_TYPE == "discord") {
    const discordClient = new DiscordClient({
        intents: [GatewayIntentBits.Guilds]
    }) // discord.jsのクライアント
    
    botClient.discordClient = discordClient // botjsのクラスにdiscord.jsのクライアントを追加

    if (process.env.DISCORD_TOKEN) {
        botClient.login(process.env.BOT_TYPE, process.env.DISCORD_TOKEN) // discord向けにログイン
    } else {
        console.warn("DiscordのTokenが無効です。")
    }
} else if (process.env.BOT_TYPE == "fluxer") { // FluxerBot
    const fluxerClient = new FluxerClient({}) // fluxer.jsのクライアント

    botClient.fluxerClient = fluxerClient // botjsのクラスにfluxer.jsのクライアントを追加

    if (process.env.FLUXER_TOKEN) {
        botClient.login(process.env.BOT_TYPE, process.env.FLUXER_TOKEN) // fluxer向けにログイン
    } else {
        console.warn("FluxerのTokenが無効です。")
    }
}
```