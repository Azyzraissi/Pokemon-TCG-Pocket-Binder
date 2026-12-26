<div align="center"><img src="assets/extension-icon.png" width="90"></div>

# <img src="assets/shop.png" width="28"> Pokémon TCG Pocket Binder

[![Raycast - Store](https://img.shields.io/static/v1?label=Raycast&message=Store&color=%23FF6363&logo=raycast&logoColor=%23FF6363)](https://www.raycast.com/store)
[![License](https://img.shields.io/badge/License-MIT-blue)](#license "Go to license section")
[![code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg)](https://github.com/prettier/prettier)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcomed-brightgreen.svg?style=flat)](https://github.com/Azyzraissi/Pokemon-TCG-Pocket-Binder/pulls)
[![Threads](https://img.shields.io/badge/azyz.dev-000000?style=social&logo=Threads&logoColor=black)](https://www.threads.net/@azyz.dev)

## <img src="assets/new-card.png" width="28"> Features

<img src="assets/cards.png" width="32"> Visualize every card in the game, its rarity, ID, and every edition available.

<img src="assets/pack-icon.png" width="32"> Check the cards obtainble in every pack and decide which one to open next for specific cards.

## Contributing

If you have any cool ideas, suggestions or find any bugs, feel free to create an issue or submit a pull request.
Check out the [Raycast Developers Documentation](https://developers.raycast.com/basics/contribute-to-an-extension) to know how to contribute to an Extension.

### Adding a new expansion

```bash
npm run update-cards
```

This downloads the latest card list, checks that every card has an image, and rewrites `src/cardsdb.json` and `src/packsdb.json`. If a new pack needs artwork or an icon, the command changes nothing and tells you which file to add in `assets/` or which line to add in `scripts/overrides.json`.

## License

This project is under the MIT License. Check out the [LICENSE](LICENSE) file for more details.

## Acknowledgements

Card data comes from [pokemon-tcg-pocket-database](https://github.com/flibustier/pokemon-tcg-pocket-database) (MIT). Card images are served by [Limitless TCG](https://pocket.limitlesstcg.com), GameRant and [pokemon-tcg.exchange](https://cards.pokemon-tcg.exchange). Pack artwork comes from [Dittobase](https://www.dittobase.com) and [Serebii](https://www.serebii.net/tcgpocket/), and pack icons from [PokeAPI](https://github.com/PokeAPI/sprites).

All card images used are © The Pokémon Company, Nintendo, and DeNA. All rights reserved.

## Connect with Me

[![Threads](https://img.shields.io/badge/azyz.dev-000000?style=social&logo=Threads&logoColor=black)](https://www.threads.net/@azyz.dev)
[![X](https://img.shields.io/badge/Aziz_Raissi-000000?style=social&logo=X&logoColor=black)](https://twitter.com/raissi_aziz)
![Github](https://img.shields.io/github/followers/azyzraissi.svg?style=social&label=GitHub&maxAge=2592000)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/J3J110P5LI)

Happy collecting! 🎉
