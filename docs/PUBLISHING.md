# Publishing to npm: a beginner's guide

How the nexa-ui packages get from this folder to npm, where anyone can `npm install` them. It covers the first release
and every later one. Checked against the npm, pnpm and Changesets docs on 23 December 2026.

## Where things stand

Version 0.1.0 of all four packages went live on 23 December 2026.

| Step                                        | Who    | Status                                                     |
| ------------------------------------------- | ------ | ---------------------------------------------------------- |
| 1. Create an npm account                    | You    | Done                                                       |
| 2. Create the free organization `nexa-ui`   | You    | Done                                                       |
| 3. Turn on two-factor sign-in               | You    | Needed for step 8, so check that it's on                   |
| 4. Prepare the packages (names, licence, …) | Claude | Done                                                       |
| 5. Check the packages                       | Claude | Done, see step 58 of the [build log](BUILD_LOG.md)         |
| 6. Push to GitHub and see the checks pass   | You    | Done                                                       |
| 7. Publish version 0.1.0                    | You    | Done                                                       |
| 8. Let GitHub publish later versions        | Both   | Step 8a: done. Step 8b: **to do**, at the release of 0.2.0 |

**Releasing a new version?** Go to [Releasing later versions](#releasing-later-versions). Steps 1 to 7 explain how the first
release was made.

## The words you'll meet

- **npm** is two things: the public website that stores packages (the _registry_), and the command that comes with Node.
- **Package**: a folder with a `package.json` that others can install. We publish four: `core`, `tokens`, `react` and
  `angular`. They need each other, so they go out together.
- **Scope**: the `@nexa-ui/` in front of a name. Only members of that organization can publish under it, so nobody else
  can release a `@nexa-ui/button`.
- **pnpm**: the tool this repo uses in place of the `npm` command. It publishes to the same registry.
- **Changesets**: the tool that remembers what changed, picks the next version number and writes the changelog.
- **Version**, such as `0.1.0`: major, minor, patch. A patch (`0.1.1`) fixes something. A minor (`0.2.0`) adds
  something. A major (`1.0.0`) can break apps. While the first number is 0, a minor may break things too: it tells
  people the kit is still young.

## 1 and 2. The account and the organization

They are separate on purpose:

- **Your account is you.** You sign in with it, and npm records it as the publisher.
- **The organization is the name on the packages.** It has no password. People are members of it, so you can add a
  colleague later without sharing your sign-in. One account can have several organizations.

Public packages are free. The organization's free plan is all you need.

## 3. Two-factor sign-in

**Why:** a stolen password must not be enough to publish something harmful under your name. npm therefore asks for a
second proof when you publish.

1. Open npmjs.com, click your picture, then **Account**, then **Enable 2FA**.
2. Follow the steps to add a security key. On Windows this can be Windows Hello: your PIN, fingerprint or face.
3. npm shows **recovery codes**. Save them somewhere other than this laptop, such as a password manager. Without your
   key and without the codes, you can lose the account.

Never share your password, a recovery code or an npm token, also not with Claude.

## 4. Preparing the packages

This is done. What each part is for, in every `packages/*/package.json`:

| Field                            | Why                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `name`, `version`                | Together they are unique on npm, forever                                                               |
| `description`, `keywords`        | Help people find it                                                                                    |
| `license` + the `LICENSE` file   | Without a licence, others legally may not use the code. MIT lets anyone, if they keep the licence text |
| `repository`, `homepage`, `bugs` | Links on the npm page. Step 8 also needs `repository` to match GitHub exactly                          |
| `files`                          | The only things that are uploaded: `dist` (the built code) and the changelog                           |
| `exports`                        | What an app may import                                                                                 |
| `publishConfig.access: public`   | Packages with a scope are private by default, and private ones cost money                              |

The version numbers came from:

```powershell
pnpm version-packages
```

It reads the notes in `.changeset/`, raises the versions (here from 0.0.0 to 0.1.0), writes each `CHANGELOG.md`, and
removes the notes it used. It publishes nothing.

## 5. Checking the packages

You can run these as often as you like. Nothing is uploaded.

```powershell
pnpm turbo run build test lint check-types --concurrency=3
```

Builds, tests and checks everything. `--concurrency=3` keeps this laptop from getting too busy.

```powershell
pnpm check-pack
```

A rehearsal ("dry run"): it packs every package the way publishing does, and stops before the upload.

```powershell
pnpm exec changeset publish-plan
```

Lists which versions are not on npm yet, so what a real publish would upload.

The packages were also installed from their packed files in a new React app and a new Angular app outside this repo. That
finds mistakes the repo itself hides, such as a file that was never packed.

## 6. Push to GitHub

```powershell
git push
```

**Why first:** the npm pages link to the repo, so it should show the same code. GitHub then runs the same checks on a
clean computer (`.github/workflows/ci.yml`). Wait for the green tick on the
[Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions).

## 7. The first publish

**Good to know before you start:** a published version is public at once and its number can never be used again, even if
you remove it. A mistake is fixed by publishing `0.1.1`.

Run these in the repo folder, one by one.

**a. Sign in.** This opens the browser, where you sign in and confirm with your second factor. It lasts for a limited
time, so later you'll do it again.

```powershell
pnpm login
```

**b. Check who you are.** It should print your npm username.

```powershell
pnpm whoami
```

**c. Publish.** This builds and tests everything once more, then uploads the packages that aren't on npm yet. When npm
asks for your second factor, open the link it shows and confirm. It may ask more than once, as there are four packages.

```powershell
pnpm release
```

**d. Send the version labels to GitHub.** The publish made git tags such as `@nexa-ui/react@0.1.0`. They mark which code
belongs to which version.

```powershell
git push --follow-tags
```

**e. Look at the result:** [npmjs.com/package/@nexa-ui/react](https://www.npmjs.com/package/@nexa-ui/react). Then try it
in an app:

```powershell
npm install @nexa-ui/react @nexa-ui/tokens
```

### What happened at our first publish

- **Each package first got a version `0.0.0-stage`**, "Temporary package placeholder for staged publishing". npm makes that
  when a package that doesn't exist yet is _staged_: uploaded, but held back until its owner approves it. It stays in the
  list of versions and does no harm, because `npm install` takes the version labelled `latest`, and that is 0.1.0.
- **The packages didn't go live together.** Each followed its placeholder by 1 to 4 minutes. React was last, at 01:54
  UTC, about two minutes after Angular. So for a moment it looked as if React had been missed.
- **Installing failed for a few more minutes** with `404 Not Found`, as npm had not yet spread the files to all its servers.

So wait about ten minutes before you decide that something went wrong. Then check:

```powershell
pnpm exec changeset publish-plan
```

It should say "No projects to publish or tag". If it lists a package, that one is not on npm. See if it's waiting for
your approval:

```powershell
pnpm stage list
```

If it's in that list, `pnpm stage approve` lets you pick it, and asks for your second factor. If it isn't, run
`pnpm release` again.

### If something goes wrong

| What you see                                       | What it means                                                                                             |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `You must be logged in` or `401`                   | The sign-in expired. Run `pnpm login` again                                                               |
| `403` or `404` while publishing                    | Your account isn't a member of `nexa-ui`, or has no two-factor sign-in. Check `pnpm whoami`               |
| Some packages went out and others didn't           | Wait ten minutes, then check as described above                                                           |
| `404` when you install a version that is brand new | npm is still spreading the files. Try again in a few minutes                                              |
| `cannot publish over the previously published …`   | That version exists. Make a changeset and a new version (below)                                           |
| You published something wrong                      | Publish a fix as a new version. Within 72 hours you can also remove it, if no other package depends on it |

## 8. Let GitHub publish

**Why:** nothing goes out if a test fails, no package gets forgotten, and you don't need to sign in on your laptop.

**How GitHub may publish without a password:** npm calls it _trusted publishing_. You tell npm: "trust the file
`release.yml` in the repo `TheoCaesar/axe-ui-kit`". At a release, GitHub proves to npm that it is running that file. There is
no password or token that can leak. It also adds _provenance_: proof on the npm page of which code a version was built from.

The file is [.github/workflows/release.yml](../.github/workflows/release.yml). Only you can change the settings below.

### a. Once, on GitHub: let it open pull requests

1. Open the repo's [Actions settings](https://github.com/TheoCaesar/axe-ui-kit/settings/actions).
2. At the bottom, under **Workflow permissions**, tick **Allow GitHub Actions to create and approve pull requests**.
3. Click **Save**.

Without it, the release stops with "GitHub Actions is not permitted to create or approve pull requests".

### b. Once per package, on npm: trust the workflow

**When:** just before the first automatic release of that package, not earlier. npm drops the setup if no release
follows within 2 days. Then you'd have to make it again.

Open the settings of the package:
[core](https://www.npmjs.com/package/@nexa-ui/core/access),
[tokens](https://www.npmjs.com/package/@nexa-ui/tokens/access),
[react](https://www.npmjs.com/package/@nexa-ui/react/access),
[angular](https://www.npmjs.com/package/@nexa-ui/angular/access). Under **Trusted Publisher**, choose **GitHub Actions**, and
fill in exactly this, with the same capitals:

| Field                | Value                                                        |
| -------------------- | ------------------------------------------------------------ |
| Organization or user | `TheoCaesar`                                                 |
| Repository           | `axe-ui-kit`                                                 |
| Workflow filename    | `release.yml`                                                |
| Environment name     | Leave empty                                                  |
| Allowed actions      | Also allow `npm publish`. Without it, the release is refused |

npm doesn't check these when you save. A typing mistake only shows up at the release.

**If the publish job on GitHub fails with `E404: 404 Not Found - PUT https://registry.npmjs.org/@nexa-ui…`:** the package isn't
missing. npm didn't accept GitHub's sign-in, and says "not found" instead. Almost always, a value in this table is different on npm.
At 0.2.0 it was `release.yaml` instead of `release.yml`.

1. Compare all four packages with the table, letter by letter, and correct them.
2. Open the failed run on the [Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions) and click **Re-run jobs**, then
   **Re-run failed jobs**. You don't need a new merge or a new version.

### c. Afterwards, for more safety

When a package has had one automatic release, set it to **Require two-factor authentication and disallow tokens**, on the same
page. Then nobody can publish it with a stolen token. GitHub's way in keeps working.

If you ever rename the GitHub repo or `release.yml`, change it on npm too, and the repo also in every `package.json`.

## Releasing later versions

There are two branches. `dev` is where the work happens, and pushing it releases nothing. `main` is what the world sees: a push
to it updates the docs site and starts a release.

**While you work, on `dev`:**

1. **Change the code**, then write down what changed. It asks which packages, and patch, minor or major:

   ```powershell
   pnpm changeset
   ```

2. **Commit** the change together with the new note in `.changeset/`, and push. No note means no release, which is right for
   a change that users won't notice.

   ```powershell
   git push
   ```

**When you want to release:**

3. **Wait for the green tick** of your last push on the [Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions).
4. **Bring `dev` to `main`.** This sends your `dev` to the `main` on GitHub, without switching branches on your laptop. If
   `main` has something that `dev` doesn't, GitHub refuses and nothing changes. Then do step 7 first.

   ```powershell
   git push origin dev:main
   ```

   GitHub runs all the checks, then opens a pull request called **Version Packages**. It raises the versions and writes the
   changelogs. Nothing is on npm yet. Bring more changes to `main` and it updates itself.

5. **Read it**, on the [pull requests page](https://github.com/TheoCaesar/axe-ui-kit/pulls). If it shows **Approve workflows to
   run**, click that to run the checks on it too. Does it raise a package that never had an automatic release? Then do step 8b
   for that package now.
6. **Merge it.** That is your approval: GitHub runs the checks once more and publishes to npm. It also adds the version tags
   and a page per version under [Releases](https://github.com/TheoCaesar/axe-ui-kit/releases).
7. **Get the new versions on your laptop**, on `dev`, so your next change starts from them:

   ```powershell
   git pull --no-rebase origin main
   ```

Do steps 4 to 6 on the same day: the docs site shows the new components right after step 4, but people can only install them
after step 6.

Follow it on the [Actions page](https://github.com/TheoCaesar/axe-ui-kit/actions), under "Release".

**If the publish job fails:** nothing is lost. Usually step 8b was missed or has a typing mistake. Fix that, open the failed
run and click **Re-run failed jobs**. Packages that did go out are skipped.

**By hand still works**, for example when GitHub is down: `pnpm version-packages`, commit, then steps 6 and 7. You sign in
as yourself there, so it also works after step 8c.

Only packages with a note get a new version, plus those that need the new version of another one. That is why React and
Angular can end up with different numbers.

## Read more

- [npm: scoped public packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages)
- [npm: two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication)
- [npm: trusted publishers](https://docs.npmjs.com/trusted-publishers)
- [npm: staged publishing](https://docs.npmjs.com/staged-publishing)
- [Changesets: automating releases](https://changesets.dev/guide/automating)
- [npm: removing a package](https://docs.npmjs.com/policies/unpublish)
- [pnpm publish](https://pnpm.io/cli/publish)
- [Changesets](https://github.com/changesets/changesets)
