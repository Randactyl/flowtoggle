import * as vscode from 'vscode';

interface PanelState {
    sidebarVisible: boolean;
    panelVisible: boolean;
    auxiliaryBarVisible: boolean;
}

let savedState: PanelState | null = null;
let isMinimized = false;

function getCurrentPanelState(): PanelState {
    return {
        sidebarVisible: vscode.workspace.getConfiguration('workbench').get('sideBar.visible') !== false,
        panelVisible: vscode.workspace.getConfiguration('workbench').get('panel.visible') !== false,
        auxiliaryBarVisible: vscode.workspace.getConfiguration('workbench').get('auxiliaryBar.visible') !== false
    };
}

function initializeState(): void {
    const currentState = getCurrentPanelState();
    const visibleCount = [currentState.sidebarVisible, currentState.panelVisible, currentState.auxiliaryBarVisible].filter(Boolean).length;

    // If at least 2 panels are visible, assume we're in "expanded" mode
    // If 2 or more are hidden, assume we're in "minimized" mode
    isMinimized = visibleCount < 2;

    if (isMinimized) {
        // Store what we want to restore to (all visible)
        savedState = {
            sidebarVisible: true,
            panelVisible: true,
            auxiliaryBarVisible: true
        };
    }
}

export function activate(context: vscode.ExtensionContext) {
    console.log('FlowToggle extension is now active');

    // Initialize state based on current panel visibility
    initializeState();

    const disposable = vscode.commands.registerCommand('flowtoggle.togglePanels', async () => {
        if (!isMinimized) {
            // Save current state and hide all panels
            savedState = getCurrentPanelState();

            // Hide all panels
            await vscode.commands.executeCommand('workbench.action.closeSidebar');
            await vscode.commands.executeCommand('workbench.action.closePanel');
            await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar');

            isMinimized = true;
            vscode.window.showInformationMessage('FlowToggle: Panels hidden');
        } else {
            // Restore previous state
            if (savedState) {
                if (savedState.sidebarVisible) {
                    await vscode.commands.executeCommand('workbench.action.focusSideBar');
                }
                if (savedState.panelVisible) {
                    await vscode.commands.executeCommand('workbench.action.togglePanel');
                }
                if (savedState.auxiliaryBarVisible) {
                    await vscode.commands.executeCommand('workbench.action.toggleAuxiliaryBar');
                }
            }

            isMinimized = false;
            vscode.window.showInformationMessage('FlowToggle: Panels restored');
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() { }
