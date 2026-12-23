# Publishing to npm: a beginner's guide

How the nexa-ui packages get from this folder to npm, where anyone can `npm install` them. It covers the first release
and every later one. Checked against the npm, pnpm and Changesets docs on 23 December 2026.

## Where things stand

| Step                                        | Who      | Status                                                     |
| ------------------------------------------- | -------- | ---------------------------------------------------------- |
| 1. Create an npm account                    | You      | Done                                                       |
| 2. Create the free organization `nexa-ui`   | You      | Done                                                       |
| 3. Turn on two-factor sign-in               | You      | **To do**, unless you did it when you created your account |
| 4. Prepare the packages (names, licence, …) | Claude   | Done                                                       |
| 5. Check the packages                       | Claude   | Done, see step 58 of the [build log](BUILD_LOG.md)         |
| 6. Push to GitHub and see the checks pass   | You      | **To do**                                                  |
| 7. Publish version 0.1.0                    | You      | **To do**                                                  |
| 8. Let GitHub publish later versions        | Together | Optional, only possible after step 7                       |

**In a hurry?** Turn on two-factor sign-in, then do steps 6 and 7.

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

**e. Look at the result:** [npmjs.com/package/@nexa-ui/react](https://www.npmjs.com/package/@nexa-ui/react). A new
package can take a few minutes to appear. Then try it in an app:

```powershell
npm install @nexa-ui/react @nexa-ui/tokens
```

### If something goes wrong

| What you see                                     | What it means                                                                                             |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `You must be logged in` or `401`                 | The sign-in expired. Run `pnpm login` again                                                               |
| `403` or `404` while publishing                  | Your account isn't a member of `nexa-ui`, or has no two-factor sign-in. Check `pnpm whoami`               |
| Some packages went out and others didn't         | Run `pnpm release` again. It skips the ones that are already on npm                                       |
| `cannot publish over the previously published …` | That version exists. Make a changeset and a new version (below)                                           |
| You published something wrong                    | Publish a fix as a new version. Within 72 hours you can also remove it, if no other package depends on it |

## Releasing later versions

1. **Change the code**, then write down what changed. Pick the packages, and patch, minor or major:

   ```powershell
   pnpm changeset
   ```

2. **Commit** the change together with the new note in `.changeset/`. Repeat 1 and 2 as often as you like. The notes
   pile up until you release.
3. **Set the versions**, when you want to release. Read the changelogs it writes, and commit them:

   ```powershell
   pnpm version-packages
   ```

4. **Push, sign in and publish**, as in steps 6 and 7.

Only packages with a note get a new version, plus those that need the new version of another one. That is why React and
Angular can end up with different numbers.

## 8. Later: let GitHub publish

**Trusted publishing** lets a GitHub workflow publish in place of your laptop. npm trusts one workflow file in one repo,
so there is no password or token that can leak. It also adds _provenance_: proof on the npm page of which code a version
was built from.

It can't be used for the first version, because npm only lets you set it up on a package that exists. So after step 7:

1. Add a release workflow to the repo, such as `.github/workflows/release.yml`. This doesn't exist yet.
2. On npmjs.com, for each of the four packages: **Settings**, then **Trusted publisher**, then **GitHub Actions**. Fill
   in user `TheoCaesar`, repository `axe-ui-kit` and workflow file `release.yml`. Under allowed actions, choose whether
   it may publish directly, or only prepare a version that you then approve with your second factor (the default, and
   the safer one).
3. Release a version within 2 days. An unused setup expires, and then you make it again.
4. When it works, set each package to **Require two-factor authentication and disallow tokens**.

If you ever rename the GitHub repo, change `repository` in every `package.json` and the settings from point 2 too.

## Read more

- [npm: scoped public packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages)
- [npm: two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication)
- [npm: trusted publishers](https://docs.npmjs.com/trusted-publishers)
- [npm: removing a package](https://docs.npmjs.com/policies/unpublish)
- [pnpm publish](https://pnpm.io/cli/publish)
- [Changesets](https://github.com/changesets/changesets)
