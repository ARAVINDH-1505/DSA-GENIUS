import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.StringTokenizer;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        // There is no count at the start: readLine() returns null when the input ends.
        String line;
        while ((line = in.readLine()) != null) {
            StringTokenizer words = new StringTokenizer(line);
            if (words.countTokens() < 2) {
                continue; // skip empty lines
            }
            long a = Long.parseLong(words.nextToken()); // long: the sum can pass the int limit
            long b = Long.parseLong(words.nextToken());
            out.append(a + b).append('\n');
        }
        System.out.print(out); // print everything at once
    }
}
