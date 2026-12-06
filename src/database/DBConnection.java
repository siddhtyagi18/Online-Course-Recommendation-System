package database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    private static final String DEFAULT_URL = "jdbc:mysql://localhost:3306/online_courses";
    private static final String DEFAULT_USER = "root";
    private static final String DEFAULT_PASSWORD = "Virat@18";

    private static String envOrDefault(String key, String fallback) {
        String value = System.getenv(key);
        return (value != null && !value.isBlank()) ? value : fallback;
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(
                envOrDefault("DB_URL", DEFAULT_URL),
                envOrDefault("DB_USER", DEFAULT_USER),
                envOrDefault("DB_PASSWORD", DEFAULT_PASSWORD)
        );
    }
}
