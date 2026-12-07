import { css } from "lit"

export const DONATION_BANNER_VARIANTS = css`
  .campaign,
  .strip,
  .sheet,
  .bar-root {
    font-family: inherit;
  }

  /* Set on the element, not :host, so the meter's shadow tree inherits it.
     Scoped to the variants: the default render adopts this sheet too and
     must keep its own meter colour. */
  .campaign donation-meter,
  .sheet donation-meter {
    display: block;
    font-size: 0.8125rem;
    --off-donation-meter-fill: #ff8714;
  }

  .link,
  .close {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    font: inherit;
    color: inherit;
  }

  .close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    color: #85746c;
    flex-shrink: 0;
  }

  .campaign {
    position: relative;
    display: grid;
    grid-template-columns: 1.25fr 1fr;
    gap: 40px;
    padding: 22px 28px;
    border-radius: 12px;
    border: 1px solid #ede0db;
    border-inline-start: 6px solid #ff8714;
    background: #fff;
    color: #201a17;
    box-sizing: border-box;
  }

  .campaign h2 {
    font-size: 22px;
    line-height: 1.2;
    margin: 0 0 8px;
  }

  .campaign p {
    font-size: 15px;
    line-height: 1.5;
    color: #52443d;
    margin: 0 0 14px;
  }

  .ask {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
    padding-top: 24px;
  }

  .tiers {
    display: flex;
    gap: 8px;
  }

  .tier {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 10px 6px;
    border-radius: 10px;
    border: 1.5px solid #d9cfc8;
    background: #fff;
    color: #201a17;
    text-align: center;
    text-decoration: none;
    font-weight: 700;
    font-size: 15px;
  }

  .tier small {
    font-weight: 500;
    font-size: 11px;
    color: #85746c;
  }

  .tier.selected {
    border-color: #201a17;
    background: #201a17;
    color: #fff;
  }

  .tier.selected small {
    color: #ede0db;
  }

  .badge {
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%);
    background: #ff8714;
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }

  .cta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px;
  }

  .give {
    display: inline-block;
    background: #201a17;
    color: #fff;
    font-weight: 700;
    font-size: 15px;
    padding: 12px 26px;
    border-radius: 999px;
    text-decoration: none;
    text-align: center;
    white-space: nowrap;
  }

  .give:hover {
    background: #3a322e;
  }

  .fine {
    font-size: 12px;
    line-height: 1.45;
    color: #85746c;
    margin: 0;
  }

  .cta .fine {
    flex: 1 1 120px;
  }

  .links {
    position: absolute;
    top: 12px;
    inset-inline-end: 16px;
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 12px;
    color: #85746c;
  }

  .links .link {
    font-weight: 600;
    text-decoration: underline;
  }

  @media (max-width: 640px) {
    .campaign {
      grid-template-columns: 1fr;
      gap: 20px;
    }

    .ask {
      padding-top: 0;
    }

    .cta {
      flex-direction: column;
      align-items: stretch;
    }
  }

  .strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 16px;
    background: #fff;
    border-top: 1px solid #ede0db;
    border-bottom: 1px solid #ede0db;
    color: #201a17;
    font-size: 14px;
  }

  .strip > span:first-child {
    min-width: 0;
  }

  .strip .more {
    color: #52443d;
  }

  @media (max-width: 639px) {
    .strip {
      font-size: 13px;
      padding-inline: 16px 12px;
    }

    .strip .more {
      display: none;
    }
  }

  .strip .go {
    color: inherit;
    font-weight: 700;
    text-decoration: underline;
    white-space: nowrap;
  }

  .strip > span:last-child {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }

  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(32, 26, 23, 0.45);
    z-index: 999;
  }

  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    background: #fff;
    color: #201a17;
    border-radius: 18px 18px 0 0;
    padding: 12px 18px 22px;
    box-sizing: border-box;
    box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.2);
    max-height: 85vh;
    overflow-y: auto;
  }

  .sheet .grab {
    width: 40px;
    height: 4px;
    border-radius: 999px;
    background: #d9cfc8;
    margin: 0 auto 12px;
  }

  .sheet h2 {
    font-size: 18px;
    line-height: 1.25;
    margin: 8px 0 6px;
  }

  .sheet p {
    font-size: 13px;
    line-height: 1.45;
    color: #52443d;
    margin: 0 0 12px;
  }

  .sheet .close {
    position: absolute;
    top: 12px;
    inset-inline-end: 14px;
  }

  .sheet donation-meter {
    margin-bottom: 14px;
  }

  .sheet .tiers {
    gap: 6px;
    margin-bottom: 10px;
  }

  .sheet .tier {
    padding: 8px 4px;
  }

  .sheet .tier small {
    font-size: 10px;
  }

  .sheet .give {
    display: block;
    font-size: 14px;
    padding: 12px;
    margin-bottom: 8px;
  }

  .sheet .fine {
    font-size: 11px;
    line-height: 1.5;
    text-align: center;
  }

  .sheet .fine .link {
    font-weight: 600;
    text-decoration: underline;
  }

  .bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 10px;
    padding-block: 10px 12px;
    padding-inline: 14px 12px;
    background: #fff;
    border-top: 1px solid #ede0db;
    box-shadow: 0 -6px 20px rgba(0, 0, 0, 0.12);
    color: #52443d;
    box-sizing: border-box;
  }

  .bar .tx {
    flex: 1;
    min-width: 0;
    font-size: 11px;
    line-height: 1.3;
  }

  .bar .tx b {
    display: block;
    color: #201a17;
    font-size: 12px;
  }

  .bar .give {
    padding: 10px 14px;
    font-size: 13px;
    white-space: nowrap;
  }

  @media (prefers-color-scheme: dark) {
    .campaign,
    .strip,
    .sheet,
    .bar {
      background: #2d2724;
      color: #f9f7f5;
      border-color: rgba(255, 255, 255, 0.15);
    }

    .campaign {
      border-inline-start-color: #ff8714;
    }

    .campaign p,
    .sheet p,
    .strip .more,
    .bar .tx,
    .fine,
    .links,
    .close {
      color: #d4cbc5;
    }

    .bar .tx b {
      color: #f9f7f5;
    }

    .tier {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.3);
      color: #f9f7f5;
    }

    .tier.selected,
    .give {
      background: #f9f7f5;
      border-color: #f9f7f5;
      color: #201a17;
    }

    .tier.selected small {
      color: #52443d;
    }

    .give:hover {
      background: #fff;
    }

    .sheet .grab {
      background: rgba(255, 255, 255, 0.3);
    }
  }
  /* classic-*: the default banner's copy and colours as a sheet, a bottom panel or a bar */
  .classic,
  .classic-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    box-sizing: border-box;
    background: #fff;
    color: #201a17;
    font-family: "Public Sans", Helvetica, Roboto, Arial, sans-serif;
  }

  .classic {
    border: 3px solid #ff6e78;
    border-bottom: 0;
    border-radius: 20px 20px 0 0;
    padding: 16px 16px 14px;
    box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.3);
    max-height: 85vh;
    overflow-y: auto;
  }

  .classic > .close {
    position: absolute;
    top: 8px;
    inset-inline-end: 10px;
    color: inherit;
  }

  .classic .hook {
    background: #008c8c;
    color: #fff;
    border-radius: 10px;
    padding: 10px 14px;
    margin: 18px 0 10px;
    font:
      700 20px/1.2 "Gill Sans",
      "Gill Sans MT",
      Calibri,
      "Trebuchet MS",
      sans-serif;
    text-transform: uppercase;
  }

  .classic .hook em {
    font-style: normal;
  }

  .classic .photo {
    display: block;
    width: 100%;
    height: 110px;
    object-fit: cover;
    object-position: center 30%;
    border-radius: 5px;
  }

  .classic p {
    margin: 12px 0 4px;
    font-size: 14px;
    line-height: 1.4;
  }

  .classic ul {
    margin: 0 0 10px;
    padding-inline-start: 20px;
    font-size: 14px;
    line-height: 1.45;
  }

  .classic donation-meter {
    display: block;
    font-size: 13px;
    margin: 6px 0 10px;
  }

  .classic donation-meter::part(shortfall) {
    display: none;
  }

  .classic .eight {
    color: #008c8c;
    font:
      700 14px/1.35 "Gill Sans",
      "Gill Sans MT",
      Calibri,
      "Trebuchet MS",
      sans-serif;
    margin: 0 0 10px;
  }

  .classic .go,
  .classic-bar .go {
    display: block;
    text-align: center;
    background: #ff6e78;
    color: #fff;
    border-radius: 30px;
    padding: 12px;
    font:
      900 20px "Segoe UI",
      Tahoma,
      Geneva,
      Verdana,
      sans-serif;
    text-decoration: none;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .classic .go:hover,
  .classic-bar .go:hover {
    background: rgba(255, 110, 120, 0.8);
  }

  .is-panel {
    display: flex;
    justify-content: center;
    gap: 32px;
    padding: 22px 40px 20px;
  }

  .is-panel .photo-col {
    flex: 0 1 500px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 10px;
  }

  .is-panel .hook {
    margin: 0;
    text-align: center;
  }

  .is-panel .photo {
    height: auto;
    border-radius: 6px;
  }

  .is-panel .text-col {
    flex: 0 1 628px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
  }

  .is-panel .title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .is-panel h3 {
    margin: 0;
    color: #ff6e78;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.2;
  }

  .is-panel p,
  .is-panel ul {
    margin: 0;
  }

  .is-panel ul {
    padding: 0;
    list-style: none;
  }

  .is-panel li {
    position: relative;
    padding-inline-start: 22px;
    margin-bottom: 2px;
  }

  .is-panel li::before {
    content: "✓";
    position: absolute;
    inset-inline-start: 0;
    color: #ff6e78;
    font-weight: 700;
  }

  .is-panel .act {
    display: flex;
    align-items: center;
    gap: 24px;
    background: #f6f1ee;
    border-radius: 12px;
    padding: 12px 16px;
  }

  .is-panel .figures {
    flex: 1;
    min-width: 0;
  }

  .is-panel donation-meter {
    margin: 0 0 6px;
  }

  .is-panel .eight {
    margin: 0;
  }

  .is-panel .go {
    flex: none;
    width: 210px;
    padding: 11px;
  }

  .is-panel > .close {
    top: 10px;
    inset-inline-end: 16px;
  }

  .classic-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 6px 8px 6px 12px;
    border-top: 3px solid #ff6e78;
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.25);
  }

  .classic-bar .tx {
    flex: 1;
    min-width: 0;
  }

  .classic-bar b {
    display: block;
    font-size: 14px;
    line-height: 1.25;
  }

  .classic-bar em {
    font-style: normal;
    color: #c8323e;
  }

  .classic-bar .track {
    height: 3px;
    border-radius: 2px;
    background: rgba(128, 128, 128, 0.4);
    margin-top: 5px;
  }

  .classic-bar .track div {
    height: 100%;
    border-radius: 2px;
    background: #ff6e78;
  }

  .classic-bar .go {
    font-size: 13px;
    padding: 7px 14px;
  }

  .classic-bar .close {
    color: inherit;
  }

  @media (min-width: 640px) {
    .classic-bar {
      gap: 20px;
      padding: 8px 40px;
    }

    .classic-bar .tx {
      flex: 0 1 auto;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .classic-bar b {
      font-size: 16px;
    }

    .classic-bar .track {
      flex: none;
      width: 180px;
      margin: 0;
    }
  }

  @media (prefers-color-scheme: dark) {
    .classic,
    .classic-bar {
      background: #2d2724;
      color: #f9f7f5;
    }

    .classic .hook {
      background: #0050a0;
    }

    .classic .eight {
      color: #14b8b8;
    }

    .is-panel .act {
      background: #3a3330;
    }

    .classic-bar em {
      color: #ff6e78;
    }
  }
`
