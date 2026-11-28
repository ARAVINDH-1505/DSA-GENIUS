import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.StringTokenizer;

public class Solution {
    // BufferedReader reads big inputs fast. Scanner is easier but much slower.
    static BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer words = new StringTokenizer("");

    /** Returns the next word of the input, reading new lines when needed. */
    static String next() throws IOException {
        while (!words.hasMoreTokens()) {
            String line = in.readLine();
            if (line == null) {
                return null; // the end of the input
            }
            words = new StringTokenizer(line);
        }
        return words.nextToken();
    }

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(next()); // the first word says how many numbers follow  // @viz:read @viz:count
        long total = 0;
        int biggest = 0;
        for (int i = 0; i < n; i++) {  // @viz:loop
            int x = Integer.parseInt(next()); // turn the word into a number  // @viz:take
            total += x;  // @viz:add
            if (i == 0 || x > biggest) {  // @viz:compare
                biggest = x;
            }
        }
        System.out.println(total);  // @viz:print-sum
        System.out.println(n == 0 ? "empty" : String.valueOf(biggest));  // @viz:print-max
    }
}
