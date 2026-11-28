import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.StringTokenizer;

public class Solution {
    static BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer words = new StringTokenizer("");

    static String next() throws IOException {
        while (!words.hasMoreTokens()) {
            String line = in.readLine();
            if (line == null) {
                return null;
            }
            words = new StringTokenizer(line);
        }
        return words.nextToken();
    }

    public static void main(String[] args) throws IOException {
        int r = Integer.parseInt(next());
        int c = Integer.parseInt(next());
        if (r == 0 || c == 0) {
            return; // an empty grid prints nothing
        }
        String[][] grid = new String[r][c];
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                grid[i][j] = next();
            }
        }
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < c; j++) {      // each input column ...
            for (int i = 0; i < r; i++) {  // ... becomes an output row
                if (i > 0) {
                    out.append(' ');
                }
                out.append(grid[i][j]);
            }
            out.append('\n');
        }
        System.out.print(out);
    }
}
