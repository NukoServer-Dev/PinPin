import { keyv } from "./db.js";

export function buildPinEmbed(content: string) {
    return {
        description: content,
        footer: {
            text: "PinPin 固定メッセージ"
        },
        color: 5763719
    };
}

export async function savePinMessage(channel: { id: string; send: (options: any) => Promise<any> }, content: string, socialType: string) {
    const message = await channel.send({
        embeds: [buildPinEmbed(content)]
    });

    await keyv.set(`${channel.id}_${socialType}`, JSON.stringify({
        "messageId": message.id,
        "content": content
    }));

    return message;
}