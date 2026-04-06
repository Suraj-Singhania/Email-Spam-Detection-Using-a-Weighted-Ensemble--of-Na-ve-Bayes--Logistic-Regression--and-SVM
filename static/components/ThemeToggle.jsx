function ThemeToggle({ theme, onToggle }) {
    return (
        <Button variant="secondary" size="sm" onClick={onToggle}>
            <span>{theme === "dark" ? "☀️" : "🌙"}</span>
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </Button>
    );
}
