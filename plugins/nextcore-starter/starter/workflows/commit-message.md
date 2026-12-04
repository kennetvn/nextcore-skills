# Workflow: commit message

The `commit-msg` hook runs `commit-trail`. Shape that passes:

```
fix(cart): #12 keep the coupon when the cart is re-priced

Problem: 41 of 300 checkouts lost the coupon after changing quantity
Root cause: reprice() rebuilds lines from the catalog and drops line.coupon (src/cart.ts:88)
Fix:
  - carry coupon through reprice()
Measured: `npm test -- cart` → 18/18; replayed the 41 carts, 41 keep the coupon
```

- Subject: `type(scope): #issue summary`, ≤ 72 chars, no trailing period.
- `fix` needs `Root cause:` (or `unknown — hypothesis: …`); `fix` / `feat` / `perf` need `Measured:` with a command or a number.
- `docs`, `chore`, `style`, `test`, `refactor`, `ci`, `build` need only the subject and the issue.
- Nothing measured: `Measured: not run — <reason>`.
- Check history: `node .nextcore/tools/commit-trail.mjs --range origin/main..HEAD`.
