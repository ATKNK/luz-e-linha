<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep wardrobe selection helpers in a browser-safe module and test favorite restoration independently of rendering, so reusing a look cannot change unrelated pieces.
- Process garment cutouts only after a browser upload and normalize their transparent bounds onto a square canvas, so clothing retains its proportions and consistent framing.
