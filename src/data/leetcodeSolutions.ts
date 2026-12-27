// Verified solved problems pulled from LeetCode public profile (Vighnesh1234).
// Note: LeetCode keeps submitted source code private behind login (submissionDetails returns null),
// so these are clean C++ reference implementations matching each solved problem.
// Swap any snippet below with your exact saved submission whenever you want!

export type LcAlgoId = 'lc1541' | 'lc111' | 'lc441' | 'lc455';

export interface SolvedAlgoEntry {
  id: LcAlgoId;
  lcNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium';
  solvedDate: string;
  slug: string;
  tags: string[];
  complexity: { time: string; space: string };
  idea: string;
  code: string;
}

export const SOLVED_ALGO_ENTRIES: SolvedAlgoEntry[] = [
  {
    id: 'lc1541',
    lcNumber: 1541,
    title: 'Minimum Insertions to Balance a Parentheses String',
    difficulty: 'Medium',
    solvedDate: '2026-10-09',
    slug: 'minimum-insertions-to-balance-a-parentheses-string',
    tags: ['String', 'Stack', 'Greedy'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    idea: 'Every "(" requires two consecutive "))". Track needed closing ")" count; if it turns odd before a "(", insert one ")" to keep pairing valid.',
    code: `int minInsertions(string s) {
    int insertions = 0;
    int need = 0; // pending ')' required

    for (char c : s) {
        if (c == '(') {
            if (need % 2 == 1) {
                insertions++; // close lone ')'
                need--;
            }
            need += 2;
        } else {
            need--;
            if (need < 0) {
                insertions++; // insert missing '('
                need = 1;     // still need 1 more ')'
            }
        }
    }
    return insertions + need;
}`,
  },
  {
    id: 'lc111',
    lcNumber: 111,
    title: 'Minimum Depth of Binary Tree',
    difficulty: 'Easy',
    solvedDate: '2026-10-06',
    slug: 'minimum-depth-of-binary-tree',
    tags: ['Tree', 'BFS', 'DFS'],
    complexity: { time: 'O(n)', space: 'O(w)' },
    idea: 'Run level-order BFS from the root. The very first node with no left and no right child guarantees the minimum root-to-leaf depth.',
    code: `int minDepth(TreeNode* root) {
    if (!root) return 0;
    queue<TreeNode*> q;
    q.push(root);
    int depth = 1;

    while (!q.empty()) {
        int sz = q.size();
        while (sz--) {
            TreeNode* node = q.front();
            q.pop();
            if (!node->left && !node->right)
                return depth; // first leaf!
            if (node->left)  q.push(node->left);
            if (node->right) q.push(node->right);
        }
        depth++;
    }
    return depth;
}`,
  },
  {
    id: 'lc441',
    lcNumber: 441,
    title: 'Arranging Coins',
    difficulty: 'Easy',
    solvedDate: '2026-09-28',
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
  {
    id: 'lc455',
    lcNumber: 455,
    title: 'Assign Cookies',
    difficulty: 'Easy',
    solvedDate: '2026-09-22',
    slug: 'assign-cookies',
    tags: ['Greedy', 'Two Pointers', 'Sorting'],
    complexity: { time: 'O(n log n)', space: 'O(1)' },
    idea: 'Sort both greed factors and cookie sizes. Greedily satisfy the least-greedy child using the smallest cookie that fits.',
    code: `int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());

    int child = 0, cookie = 0;
    while (child < g.size() && cookie < s.size()) {
        if (s[cookie] >= g[child]) {
            child++; // satisfied
        }
        cookie++;
    }
    return child;
}`,
  },
];
