    const COINBASE = 'COINBASE';
    //---------------------------------------------------
    let coinbase = {};
    coinbase.zec_usd = document.getElementById("coinbase-zec-usd");
    coinbase.zec_eur = document.getElementById("coinbase-zec-eur");
    coinbase.xmr_usd = document.getElementById("coinbase-xmr-usd");
    coinbase.xmr_eur = document.getElementById("coinbase-xmr-btc");
    coinbase.btc_usd = document.getElementById("coinbase-btc-usd");
    coinbase.btc_eur = document.getElementById("coinbase-btc-eur");
    coinbase.eth_usd = document.getElementById("coinbase-eth-usd");
    coinbase.eth_eur = document.getElementById("coinbase-eth-eur");

    coinbase.refresh = document.getElementById("refresh-coinbase");
    coinbase.refresh.addEventListener("click", () => {
        initCoinbaseWebsocket();
    });

    function initCoinbaseWebsocket() {
        coinbase.url = "wss://ws-feed.exchange.coinbase.com";      
        coinbase.wsClient = new WebSocket(coinbase.url);
        coinbase.wsClient.addEventListener("open", () => {
            console.log(`${COINBASE} client ws opened connected`);
            coinbase.refresh.style.display = 'none';
            /*
                {
                    "type": "subscribe",
                    "product_ids": [
                        "ETH-USD",
                        "BTC-USD"
                    ],
                    "channels": ["ticker"]
                }
            */               
           //"ZEC-EUR",        
            coinbase.wsClient.send(`{
                "type": "subscribe",
                "product_ids": [
                    "ZEC-USD",               
                    "BTC-USD",
                    "BTC-EUR",
                    "ETH-USD",
                    "ETH-EUR"
                ],
                "channels": ["ticker"]
            }`);        
        });

        coinbase.wsClient.addEventListener("close", () => {
            console.log(`${COINBASE} client is closed`);
            coinbase.refresh.style.display = '';
        });
        coinbase.wsClient.addEventListener("message", (e) => {
            //console.log(`${COINBASE} client received: ${e.data}`);

            /*
            {
            "type": "ticker",
            "sequence": 37475248783,
            "product_id": "ETH-USD",
            "price": "1285.22",
            "open_24h": "1310.79",
            "volume_24h": "245532.79269678",
            "low_24h": "1280.52",
            "high_24h": "1313.8",
            "volume_30d": "9788783.60117027",
            "best_bid": "1285.04",
            "best_bid_size": "0.46688654",
            "best_ask": "1285.27",
            "best_ask_size": "1.56637040",
            "side": "buy",
            "time": "2022-10-19T23:28:22.061769Z",
            "trade_id": 370843401,
            "last_size": "11.4396987"
            }
            */
            if (e.data != null) {
                try {
                    let coinbaseData = JSON.parse(e.data);

                    if (coinbaseData.type == null || coinbaseData.type !== 'ticker') {
                        return;
                    }
                  
                    let priceElement = 'null';
                    switch (coinbaseData.product_id) {
                        case "ZEC-USD":
                            priceElement = coinbase.zec_usd;
                            break;
                        case "ZEC-EUR":
                            priceElement = coinbase.zec_eur;
                            break;
                        case "XMR-USD":
                            priceElement = coinbase.xmr_usd;
                            break;
                        case "XMR-BTC":
                            priceElement = coinbase.xmr_btc;
                            break;
                        case "BTC-USD":
                            priceElement = coinbase.btc_usd;
                            break;
                        case "BTC-EUR":
                            priceElement = coinbase.btc_eur;
                            break;     
                        case "ETH-USD":
                            priceElement = coinbase.eth_usd;
                            break;
                        case "ETH-EUR":
                            priceElement = coinbase.eth_eur;
                            break;                                                                                                                      
                    }

                    let oldPrice = Number(priceElement.textContent);
                    let newPrice = Number(coinbaseData.price);

                    priceElement.removeAttribute('class');
                    if (oldPrice > newPrice) {
                        priceElement.classList.add("text-color-red");
                    } else if(oldPrice < newPrice) {
                        priceElement.classList.add("text-color-green");
                    }
                    priceElement.innerHTML = newPrice;
                        
                    
                } catch (exception) {

                }
            }
        });
        coinbase.wsClient.addEventListener("error", (e) => {
            log(`${COINBASE} has received error: ${e.data}`);
        });
    }    

    initCoinbaseWebsocket();    