import * as vscode from 'vscode';

interface PanelState {
    sidebarVisible: boolean;
    panelVisible: boolean;
    auxiliaryBarVisible: boolean;
}

// Show/Hide All command state: null = unknown, true = showing, false = hiding
let showHideAllState: boolean | null = null;

// Toggle Current command state: null = no snapshot, PanelState = snapshot to restore
let toggleCurrentSnapshot: PanelState | null = null;

function getCurrentPanelState(): PanelState {
    return {
        sidebarVisible: vscode.workspace.getConfiguration('workbench').get('sideBar.visible') !== false,
        panelVisible: vscode.workspace.getConfiguration('workbench').get('panel.visible') !== false,
        auxiliaryBarVisible: vscode.workspace.getConfiguration('workbench').get('auxiliaryBar.visible') !== false
    };
}

export function activate(context: vscode.ExtensionContext) {
    console.log('FlowToggle extension is now active');

    // Show/Hide All command: always shows or hides all panels
    const togglePanelsDisposable = vscode.commands.registerCommand('flowtoggle.togglePanels', async () => {
        if (showHideAllState === null) {
            // First invocation: show any currently hiding panels
            const currentState = getCurrentPanelState();

            if (!currentState.sidebarVisible) {
                await vscode.commands.executeCommand('workbench.action.focusSideBar');
            }
            if (!currentState.panelVisible) {
                await vscode.commands.executeCommand('workbench.action.togglePanel');
            }
            if (!currentState.auxiliaryBarVisible) {
                await vscode.commands.executeCommand('workbench.action.toggleAuxiliaryBar');
            }

            showHideAllState = true;
            vscode.window.showInformationMessage('FlowToggle: All panels shown');
        } else if (showHideAllState === true) {
            // Currently showing: hide all panels
            await vscode.commands.executeCommand('workbench.action.closeSidebar');
            await vscode.commands.executeCommand('workbench.action.closePanel');
            await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar');

            showHideAllState = false;
            vscode.window.showInformationMessage('FlowToggle: All panels hidden');
        } else {
            // Currently hiding: show all panels
            await vscode.commands.executeCommand('workbench.action.focusSideBar');

            const currentState = getCurrentPanelState();
            if (!currentState.panelVisible) {
                await vscode.commands.executeCommand('workbench.action.togglePanel');
            }
            if (!currentState.auxiliaryBarVisible) {
                await vscode.commands.executeCommand('workbench.action.toggleAuxiliaryBar');
            }

            showHideAllState = true;
            vscode.window.showInformationMessage('FlowToggle: All panels shown');
        }
    });

    // Toggle Current command: remembers and restores current panel configuration
    const toggleCurrentDisposable = vscode.commands.registerCommand('flowtoggle.toggleCurrent', async () => {
        if (toggleCurrentSnapshot === null) {
            // No snapshot: save current state and hide visible panels
            toggleCurrentSnapshot = getCurrentPanelState();

            if (toggleCurrentSnapshot.sidebarVisible) {
                await vscode.commands.executeCommand('workbench.action.closeSidebar');
            }
            if (toggleCurrentSnapshot.panelVisible) {
                await vscode.commands.executeCommand('workbench.action.closePanel');
            }
            if (toggleCurrentSnapshot.auxiliaryBarVisible) {
                await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar');
            }

            vscode.window.showInformationMessage('FlowToggle: Current panels hidden');
        } else {
            // Snapshot exists: restore panels and discard snapshot
            if (toggleCurrentSnapshot.sidebarVisible) {
                await vscode.commands.executeCommand('workbench.action.focusSideBar');
            }
            if (toggleCurrentSnapshot.panelVisible) {
                await vscode.commands.executeCommand('workbench.action.togglePanel');
            }
            if (toggleCurrentSnapshot.auxiliaryBarVisible) {
                await vscode.commands.executeCommand('workbench.action.toggleAuxiliaryBar');
            }

            toggleCurrentSnapshot = null;
            vscode.window.showInformationMessage('FlowToggle: Panels restored');
        }
    });

    context.subscriptions.push(togglePanelsDisposable, toggleCurrentDisposable);
}

export function deactivate() { }
