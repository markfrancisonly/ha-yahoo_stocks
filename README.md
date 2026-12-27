# Yahoo Stocks

Stock prices from Yahoo Finance in Home Assistant: a sensor for each ticker, and a dashboard card with today's price line.

<img width="600" alt="Six stocks as square boxes with price, change and today's price line" src="images/card.png" />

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
