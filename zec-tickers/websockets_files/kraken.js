    const KRAKEN = 'KRAKEN';
    //---------------------------------------------------
    let kraken = {};        
    kraken.zec_usd = document.getElementById("kraken-zec-usd");
    kraken.zec_eur = document.getElementById("kraken-zec-eur");
    kraken.xmr_usd = document.getElementById("kraken-xmr-usd");
    kraken.xmr_eur = document.getElementById("kraken-xmr-eur");
    kraken.btc_usd = document.getElementById("kraken-btc-usd");
    kraken.btc_eur = document.getElementById("kraken-btc-eur");
    kraken.eth_usd = document.getElementById("kraken-eth-usd");
    kraken.eth_eur = document.getElementById("kraken-eth-eur");

    kraken.refresh = document.getElementById("refresh-kraken");
    kraken.refresh.addEventListener("click", () => {
        initKrakenWebsocket();
    });

    function initKrakenWebsocket() {
        kraken.url = "wss://ws.kraken.com/v2"
        kraken.wsClient = new WebSocket(kraken.url);
        kraken.wsClient.addEventListener("open", () => {
            console.log(`${KRAKEN} client ws opened connected`);
            kraken.refresh.style.display = 'none';

            kraken.wsClient.send(`{
                "method": "subscribe",
                "params": {
                    "channel": "ticker",
                    "symbol": [
                        "ZEC/USD", "ZEC/EUR", "XMR/USD", "XMR/EUR", "BTC/USD", "BTC/EUR", "ETH/USD", "ETH/EUR"
                    ]
                }
            }`);
        });

        kraken.wsClient.addEventListener("close", () => {
            console.log(`${KRAKEN} client is closed`);
            kraken.refresh.style.display = '';

        });
        kraken.wsClient.addEventListener("message", (e) => {
            //console.log(`${KRAKEN} client received: ${e.data}`);
            /*
            {
                "channel":"ticker",
                "type":"update",
                "data":[{
                    "symbol":"ETH/EUR",
                    "bid":3825.06,
                    "bid_qty":0.32014413,
                    "ask":3825.31,
                    "ask_qty":11.12548233,
                    "last":3825.06,
                    "volume":5293.38645154,
                    "vwap":3834.01,
                    "low":3781.00,
                    "high":3905.26,
                    "change":28.69,
                    "change_pct":0.76
                }]
            }
            */
            if (e.data != null) {
                try {
                    let krakenData = JSON.parse(e.data);
                    let tickers = krakenData.data;                    
                    tickers.forEach((ticker, index, arr) => {
                        let priceElement = '-';
                        switch(ticker.symbol) {
                            case "ZEC/USD":
                                priceElement = kraken.zec_usd;
                                break;
                            case "ZEC/EUR":
                                priceElement = kraken.zec_eur;
                                break;
                            case "XMR/USD":
                                priceElement = kraken.xmr_usd;
                                break;
                            case "XMR/EUR":
                                priceElement = kraken.xmr_eur;
                                break;
                            case "BTC/USD":
                                priceElement = kraken.btc_usd;
                                break;
                            case "BTC/EUR":
                                priceElement = kraken.btc_eur;
                                break;     
                            case "ETH/USD":
                                priceElement = kraken.eth_usd;
                                break;
                            case "ETH/EUR":
                                priceElement = kraken.eth_eur;
                                break;                                                                                                                      
                        }

                        let oldPrice = Number(priceElement.textContent);
                        let newPrice = Number(ticker.last);

                        priceElement.removeAttribute('class');
                        if (oldPrice > newPrice) {
                            priceElement.classList.add("text-color-red");
                        } else if(oldPrice < newPrice) {
                            priceElement.classList.add("text-color-green");
                        }
                        priceElement.innerHTML = ticker.last;
                        
                    });
                } catch (exception) {

                }
            }
        });
        kraken.wsClient.addEventListener("error", (e) => {
            log(`${BITFINEX} has received error: ${e.data}`);
        });
    }    

    initKrakenWebsocket();