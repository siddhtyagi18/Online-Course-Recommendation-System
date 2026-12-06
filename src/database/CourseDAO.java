package database;

import model.Course;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CourseDAO {

    private static final Path LOCAL_STORE = Paths.get(
            System.getProperty("courses.store.path", "courses_local.tsv")
    );
    private static boolean fallbackLogged = false;

    public boolean addCourse(Course course) {
        String sql = "INSERT INTO courses (name, category, difficulty, rating, duration, description) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, course.getCourseName());
            stmt.setString(2, course.getCategory());
            stmt.setString(3, course.getDifficulty());
            stmt.setDouble(4, course.getRating());
            stmt.setInt(5, course.getDurationHours());
            stmt.setString(6, course.getDescription());

            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            logFallbackOnce(e);
            return addCourseLocal(course);
        }
    }

    public ArrayList<Course> getAllCourses() {
        ArrayList<Course> courses = new ArrayList<>();
        String sql = "SELECT * FROM courses";

        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            while (rs.next()) {
                Course c = new Course(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("category"),
                        rs.getString("difficulty"),
                        rs.getDouble("rating"),
                        rs.getInt("duration"),
                        rs.getString("description")
                );
                courses.add(c);
            }
            return courses;
        } catch (SQLException e) {
            logFallbackOnce(e);
            return getAllCoursesLocal();
        }
    }

    private static synchronized void logFallbackOnce(SQLException e) {
        if (!fallbackLogged) {
            System.err.println("MySQL unavailable (" + e.getMessage() + "); using local store: " + LOCAL_STORE.toAbsolutePath());
            fallbackLogged = true;
        }
    }

    private synchronized boolean addCourseLocal(Course course) {
        try {
            ArrayList<Course> courses = getAllCoursesLocal();
            int id = course.getCourseId() > 0 ? course.getCourseId() : nextId(courses);
            courses.add(new Course(
                    id,
                    course.getCourseName(),
                    course.getCategory(),
                    course.getDifficulty(),
                    course.getRating(),
                    course.getDurationHours(),
                    course.getDescription()
            ));
            saveLocalCourses(courses);
            return true;
        } catch (IOException e) {
            e.printStackTrace();
            return false;
        }
    }

    private synchronized ArrayList<Course> getAllCoursesLocal() {
        try {
            if (!Files.exists(LOCAL_STORE)) {
                ArrayList<Course> seed = defaultCourses();
                saveLocalCourses(seed);
                return seed;
            }
            List<String> lines = Files.readAllLines(LOCAL_STORE, StandardCharsets.UTF_8);
            ArrayList<Course> courses = new ArrayList<>();
            for (String line : lines) {
                if (line.isBlank()) {
                    continue;
                }
                String[] parts = line.split("\t", -1);
                if (parts.length < 7) {
                    continue;
                }
                courses.add(new Course(
                        Integer.parseInt(parts[0]),
                        unescape(parts[1]),
                        unescape(parts[2]),
                        unescape(parts[3]),
                        Double.parseDouble(parts[4]),
                        Integer.parseInt(parts[5]),
                        unescape(parts[6])
                ));
            }
            return courses;
        } catch (IOException | NumberFormatException e) {
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    private void saveLocalCourses(List<Course> courses) throws IOException {
        Path parent = LOCAL_STORE.getParent();
        if (parent != null) {
            Files.createDirectories(parent);
        }
        List<String> lines = new ArrayList<>(courses.size());
        for (Course c : courses) {
            lines.add(String.join("\t",
                    String.valueOf(c.getCourseId()),
                    escape(c.getCourseName()),
                    escape(c.getCategory()),
                    escape(c.getDifficulty()),
                    String.valueOf(c.getRating()),
                    String.valueOf(c.getDurationHours()),
                    escape(c.getDescription())
            ));
        }
        Files.write(LOCAL_STORE, lines, StandardCharsets.UTF_8);
    }

    private static int nextId(List<Course> courses) {
        int max = 0;
        for (Course c : courses) {
            if (c.getCourseId() > max) {
                max = c.getCourseId();
            }
        }
        return max + 1;
    }

    private static ArrayList<Course> defaultCourses() {
        ArrayList<Course> list = new ArrayList<>();
        list.add(new Course(101, "Java Fundamentals", "Programming", "Beginner", 4.7, 24, "Core Java, OOP, and Collections"));
        list.add(new Course(102, "Data Structures & Algorithms", "Programming", "Intermediate", 4.8, 36, "Arrays, trees, graphs, and dynamic programming"));
        list.add(new Course(103, "Python for Data Science", "Data Science", "Beginner", 4.6, 20, "NumPy, Pandas, and data visualization"));
        list.add(new Course(104, "Machine Learning Foundations", "Data Science", "Intermediate", 4.8, 30, "Regression, classification, and model evaluation"));
        list.add(new Course(105, "SQL & JDBC Mastery", "Database", "Beginner", 4.5, 14, "Relational queries, joins, and Java JDBC"));
        return list;
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        return value
                .replace("\\", "\\\\")
                .replace("\t", "\\t")
                .replace("\r", "\\r")
                .replace("\n", "\\n");
    }

    private static String unescape(String value) {
        StringBuilder sb = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char ch = value.charAt(i);
            if (ch == '\\' && i + 1 < value.length()) {
                char next = value.charAt(++i);
                switch (next) {
                    case '\\' -> sb.append('\\');
                    case 't' -> sb.append('\t');
                    case 'r' -> sb.append('\r');
                    case 'n' -> sb.append('\n');
                    default -> {
                        sb.append('\\');
                        sb.append(next);
                    }
                }
            } else {
                sb.append(ch);
            }
        }
        return sb.toString();
    }
}
