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
        int n = Integer.parseInt(next());
        String[] nums = new String[n];
        for (int i = 0; i < n; i++) {
            nums[i] = next(); // keep them as words: we only print them again
        }
        // Build the whole line first, then print once. Many small prints are slow.
        StringBuilder out = new StringBuilder();
        for (int i = n - 1; i >= 0; i--) {
            if (i != n - 1) {
                out.append(' ');
            }
            out.append(nums[i]);
        }
        System.out.println(out);
    }
}
