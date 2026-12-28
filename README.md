# Yahoo Stocks

Stock prices from Yahoo Finance in Home Assistant: a sensor for each ticker, and a dashboard card with today's price line.

<img width="600" alt="Six stocks as square boxes with price, change and today's price line" src="images/card.png" />

<!-- ha-marketplace:exclude-start -->

## Installation

### Home Assistant Marketplace

[![Open Yahoo Stocks in Home Assistant Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=markfrancisonly&repository=ha-yahoo_stocks&category=integration)

1. Open the button above as a Home Assistant administrator. The Marketplace
   button requires Home Assistant 2026.11 or later.
2. Connect GitHub if prompted, then add **markfrancisonly/ha-yahoo_stocks** as a
   custom **Integration** repository and select **Install**.
3. Restart Home Assistant if prompted, then [set up Yahoo Stocks](#set-up-yahoo-stocks).

You can also use **Settings → Marketplace → Add from link** and paste
`https://github.com/markfrancisonly/ha-yahoo_stocks`.

<details>
<summary>HACS or manual installation</summary>

- **HACS** (Home Assistant before 2026.11) — Open **Custom repositories**, add
  `https://github.com/markfrancisonly/ha-yahoo_stocks` as an **Integration**,
  then download **Yahoo Stocks**.
- **Manual** — Copy the `custom_components/yahoo_stocks` directory from this
  repository into `config/custom_components/`.

Restart Home Assistant, then continue with setup.

</details>

<!-- ha-marketplace:exclude-end -->

## Set up Yahoo Stocks

Go to **Settings → Devices & services → Add integration → Yahoo Stocks** and
enter your tickers, such as `QQQ, SPY`.

## Card

The card is included with the integration. Add **Yahoo Stocks** from the card picker, or use YAML:

```yaml
type: custom:yahoo-stocks-card
```

This shows all your stocks, the lowest change first. All boxes use the same scale, so you can compare them. The dotted line is the previous close. Tap a box to see its history.

### Fill the screen

Two rows of boxes fit on the screen when the card has a view to itself:

```yaml
title: Watchlist
type: panel
cards:
  - type: custom:yahoo-stocks-card
```

### Choose the stocks

The boxes keep the order of the list:

```yaml
type: custom:yahoo-stocks-card
entities:
  - sensor.yahoo_stocks_spy
  - sensor.yahoo_stocks_qqq
```

### One stock

```yaml
type: custom:yahoo-stocks-card
entities:
  - sensor.yahoo_stocks_tsla
```

### Options

| Option | Default | Description |
| --- | --- | --- |
| `entities` | All stocks | The stocks to show, in this order. |
| `columns` | Up to 3, or 2 on a phone | Number of boxes in a row. |

## Sensors

<img height="500" alt="The sensors of six stocks" src="https://github.com/user-attachments/assets/cb373758-cbf4-445e-a4e4-b80194ee2951" />
