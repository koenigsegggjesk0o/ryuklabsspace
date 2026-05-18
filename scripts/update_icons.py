import re

file_path = 'src/components/apps/settings/SettingsApp.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Remove the settings-header-nav blocks entirely
content = re.sub(r'<div className="settings-header-nav">.*?</div>\s*<h1 className="settings-header-title">', '<h1 className="settings-header-title">', content, flags=re.DOTALL)

# Add import
if 'import { MacIcons }' not in content:
    content = content.replace("import './SettingsApp.css';", "import { MacIcons } from './MacIcons';\nimport './SettingsApp.css';")

# Literal replace for sidebar icons based on background color markers
content = re.sub(r'(<span className="settings-sidebar-icon" style={{background: \'#8e8e93\'}}>).*?(</span>)', r'\1<MacIcons.General />\2', content, flags=re.DOTALL)
content = re.sub(r'(<span className="settings-sidebar-icon" style={{background: \'#1c1c1e\'}}>).*?(</span>)', r'\1<MacIcons.Appearance />\2', content, flags=re.DOTALL)
content = re.sub(r'(<span className="settings-sidebar-icon" style={{background: \'#f2f2f7\', color: \'#1c1c1e\', border: \'1px solid #d1d1d6\'}}>).*?(</span>)', r'\1<MacIcons.Family />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Wi-Fi)', r'\1<MacIcons.Wifi />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Bluetooth)', r'\1<MacIcons.Bluetooth />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Network)', r'\1<MacIcons.Network />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>VPN)', r'\1<MacIcons.VPN />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#ff375f\'}}>).*?(</span><span>Notifications)', r'\1<MacIcons.Notifications />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#ff375f\'}}>).*?(</span><span>Sound)', r'\1<MacIcons.Sound />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#5e5ce6\'}}>).*?(</span><span>Focus)', r'\1<MacIcons.Focus />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#5e5ce6\'}}>).*?(</span><span>Screen Time)', r'\1<MacIcons.ScreenTime />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Accessibility)', r'\1<MacIcons.Accessibility />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#8e8e93\'}}>).*?(</span><span>Control Center)', r'\1<MacIcons.ControlCenter />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'linear-gradient.*?\'}}>).*?(</span><span>Siri)', r'\1<MacIcons.Siri />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Privacy)', r'\1<MacIcons.Privacy />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#1c1c1e\'}}>).*?(</span><span>Desktop)', r'\1<MacIcons.Desktop />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Displays)', r'\1<MacIcons.Displays />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#34c759\'}}>).*?(</span><span>Wallpaper)', r'\1<MacIcons.Wallpaper />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#34c759\'}}>).*?(</span><span>Screen Saver)', r'\1<MacIcons.ScreenSaver />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#34c759\'}}>).*?(</span><span>Battery)', r'\1<MacIcons.Battery />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#1c1c1e\'}}>).*?(</span><span>Lock Screen)', r'\1<MacIcons.LockScreen />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#ff2d55\'}}>).*?(</span><span>Touch ID)', r'\1<MacIcons.TouchID />\2', content, flags=re.DOTALL)
content = re.sub(r'(onClick=\{[^}]+\}><span className="settings-sidebar-icon" style={{background: \'#0a84ff\'}}>).*?(</span><span>Users)', r'\1<MacIcons.Users />\2', content, flags=re.DOTALL)

# For the general section right pane content
general_match = re.search(r"activeSection === 'general' \? \((.*?)\) : activeSection === 'appearance'", content, flags=re.DOTALL)
if general_match:
    gcode = general_match.group(1)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#34c759" label="File Sharing"', 'icon={<MacIcons.General />} iconBg="#34c759" label="File Sharing"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#ff9f0a" label="Media Sharing"', 'icon={<MacIcons.Sound />} iconBg="#ff9f0a" label="Media Sharing"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#5e5ce6" label="Screen Sharing"', 'icon={<MacIcons.Displays />} iconBg="#5e5ce6" label="Screen Sharing"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#8e8e93" label="Content Caching"', 'icon={<MacIcons.Network />} iconBg="#8e8e93" label="Content Caching"', gcode, flags=re.DOTALL)
    
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#0a84ff" label="Bluetooth Sharing"', 'icon={<MacIcons.Bluetooth />} iconBg="#0a84ff" label="Bluetooth Sharing"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#8e8e93" label="Printer Sharing"', 'icon={<MacIcons.Printer />} iconBg="#8e8e93" label="Printer Sharing"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#0a84ff" label="Internet Sharing"', 'icon={<MacIcons.Globe />} iconBg="#0a84ff" label="Internet Sharing"', gcode, flags=re.DOTALL)
    
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#8e8e93" label="Remote Management"', 'icon={<MacIcons.RemoteApp />} iconBg="#8e8e93" label="Remote Management"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#8e8e93" label="Remote Login"', 'icon={<MacIcons.RemoteApp />} iconBg="#8e8e93" label="Remote Login"', gcode, flags=re.DOTALL)
    gcode = re.sub(r'icon=\{<svg.*?</svg>\} iconBg="#8e8e93" label="Remote Application Scripting"', 'icon={<MacIcons.RemoteApp />} iconBg="#8e8e93" label="Remote Application Scripting"', gcode, flags=re.DOTALL)

    content = content[:general_match.start(1)] + gcode + content[general_match.end(1):]

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS")
