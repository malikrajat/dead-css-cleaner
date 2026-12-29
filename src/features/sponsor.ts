import * as vscode from 'vscode';
import { SPONSOR_COMMAND } from '../core/commandIds';

export const SPONSOR_URL = 'https://github.com/sponsors/malikrajat';

/**
 * Register the sponsor button shown inside the editor: a heart button in the
 * status bar and the "Dead CSS by component" view title, plus the matching
 * `Dead CSS Cleaner: Sponsor on GitHub` command in the Command Palette.
 */
export function registerSponsor(context: vscode.ExtensionContext): void {
    context.subscriptions.push(
        vscode.commands.registerCommand(SPONSOR_COMMAND, () => vscode.env.openExternal(vscode.Uri.parse(SPONSOR_URL))),
        createSponsorStatusBarItem(),
    );
}

function createSponsorStatusBarItem(): vscode.StatusBarItem {
    const item = vscode.window.createStatusBarItem('deadCssCleaner.sponsor', vscode.StatusBarAlignment.Right, 100);
    item.name = 'Dead CSS Cleaner Sponsor';
    item.text = '$(heart) Sponsor';
    item.tooltip = 'Sponsor Dead CSS Cleaner on GitHub';
    item.command = SPONSOR_COMMAND;
    item.show();
    return item;
}
