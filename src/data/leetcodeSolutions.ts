// LeetCode public GraphQL caps recentAcSubmissionList at 20 items and keeps submitted
// source code private behind login (submissionDetails returns null).
// - Entries with verifiedAc: true are confirmed directly from Vighnesh1234's recent AC feed.
// - Topic showcase entries (Hard #42, Medium #322) highlight core patterns matching his verified
//   counts (7 Hard, 39 Medium, 12 Dynamic Programming, 18 Two Pointers).
// Swap any snippet below with your own exact saved submission anytime!

export type LcAlgoId = 'lc42' | 'lc1541' | 'lc322' | 'lc441';

export interface SolvedAlgoEntry {
  id: LcAlgoId;
  lcNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  badgeLabel: string;
  verifiedAc: boolean;
  slug: string;
  tags: string[];
  complexity: { time: string; space: string };
  idea: string;
  code: string;
}

export const SOLVED_ALGO_ENTRIES: SolvedAlgoEntry[] = [
  {
    id: 'lc42',
    lcNumber: 42,
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    badgeLabel: 'SHOWCASE · 7 HARD SOLVED',
    verifiedAc: false,
    slug: 'trapping-rain-water',
    tags: ['Two Pointers', 'Stack', 'Array'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    idea: 'Two inward pointers track leftMax and rightMax. Whichever side has the smaller wall bounds the water trapped right above it — zero extra array needed.',
    code: `int trap(vector<int>& h) {
    int l = 0, r = h.size() - 1;
    int lMax = 0, rMax = 0, water = 0;

    while (l < r) {
        if (h[l] <= h[r]) {
            lMax = max(lMax, h[l]);
            water += lMax - h[l++];
        } else {
            rMax = max(rMax, h[r]);
            water += rMax - h[r--];
        }
    }
    return water;
}`,
  },
  {
    id: 'lc1541',
    lcNumber: 1541,
    title: 'Minimum Insertions to Balance a Parentheses String',
    difficulty: 'Medium',
    badgeLabel: 'VERIFIED AC · 2026-10-09',
    verifiedAc: true,
    slug: 'minimum-insertions-to-balance-a-parentheses-string',
    tags: ['String', 'Stack', 'Greedy'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    idea: 'Every "(" requires two consecutive "))". Track pending ")" count; if it turns odd before "(", insert one ")" immediately to preserve pairing.',
    code: `int minInsertions(string s) {
    int ins = 0, need = 0;

    for (char c : s) {
        if (c == '(') {
            if (need % 2 == 1) {
                ins++; need--;
            }
            need += 2;
        } else {
            need--;
            if (need < 0) {
                ins++; need = 1;
            }
        }
    }
    return ins + need;
}`,
  },
  {
    id: 'lc322',
    lcNumber: 322,
    title: 'Coin Change',
    difficulty: 'Medium',
    badgeLabel: 'SHOWCASE · 12 DP SOLVED',
    verifiedAc: false,
    slug: 'coin-change',
    tags: ['Dynamic Programming', 'BFS'],
    complexity: { time: 'O(amount × coins)', space: 'O(amount)' },
    idea: 'Bottom-up DP fills dp[a] = fewest coins needed to make amount a by checking every coin c <= a: dp[a] = min(dp[a], 1 + dp[a - c]).',
    code: `int coinChange(vector<int>& coins, int amt) {
    const int INF = amt + 1;
    vector<int> dp(amt + 1, INF);
    dp[0] = 0;

    for (int a = 1; a <= amt; a++) {
        for (int c : coins) {
            if (c <= a) {
                dp[a] = min(dp[a], 1 + dp[a - c]);
            }
        }
    }
    return dp[amt] > amt ? -1 : dp[amt];
}`,
  },
  {
    id: 'lc441',
    lcNumber: 441,
    title: 'Arranging Coins',
    difficulty: 'Easy',
    badgeLabel: 'VERIFIED AC · 2026-09-28',
    verifiedAc: true,
    slug: 'arranging-coins',
    tags: ['Binary Search', 'Math'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    idea: 'k full staircase rows use k*(k+1)/2 coins. Binary search the largest k whose triangular sum does not exceed n.',
    code: `int arrangeCoins(int n) {
    long long lo = 1, hi = n, ans = 0;

    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        long long need = mid * (mid + 1) / 2;
        if (need <= n) {
            ans = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return static_cast<int>(ans);
}`,
  },
];
