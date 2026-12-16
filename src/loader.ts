import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import type { BotJS, Commands, CommandHandlers } from "@nekodev123/botjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface CommandModule {
    commandName: string;
    commandData: Commands;
    execute: CommandHandlers;
}

function isCommandData(value: unknown): value is Commands {
    if (typeof value !== 'object' || value === null) return false;
    const data = value as Record<string, unknown>;
    return (
        typeof data.name === 'string' &&
        Array.isArray(data.allowSocialType)
    );
}

function isCommandModule(value: unknown): value is CommandModule {
    if (typeof value !== 'object' || value === null) return false;
    const mod = value as Record<string, unknown>;
    return (
        typeof mod.commandName === 'string' &&
        mod.commandName.length > 0 &&
        typeof mod.execute === 'function' &&
        isCommandData(mod.commandData)
    );
}

export async function loadCommands(client: BotJS) {
    const foldersPath = path.join(__dirname, 'commands');

    if (!fs.existsSync(foldersPath)) {
        console.warn(`[警告] commands ディレクトリが見つかりません: ${foldersPath}`);
        return;
    }

    const commandFiles = fs
        .readdirSync(foldersPath)
        .filter((file) => file.endsWith('.js') || file.endsWith('.mjs'));

    for (const commandFile of commandFiles) {
        const commandsPath = path.join(foldersPath, commandFile);

        if (fs.statSync(commandsPath).isDirectory()) continue;
        console.log(commandFile);

        try {
            const imported = await import(pathToFileURL(commandsPath).href);
            const command: unknown = imported?.default;

            if (isCommandModule(command)) {
                console.log(`${command.commandName}がロードされました。`);
                client.command(command.commandName, command.execute, command.commandData);
            } else {
                console.warn(`[警告] ${commandFile} は読み込まれません。（必要なプロパティまたは型が不正です）`);
            }
        } catch (error) {
            console.error(`[エラー] ${commandFile} の読み込みに失敗しました:`, error);
        }
    }
}