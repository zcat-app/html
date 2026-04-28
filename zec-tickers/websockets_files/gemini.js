    const GEMINI = 'GEMINI';
    //---------------------------------------------------
    let gemini = {};    
    gemini.zec_usd = document.getElementById("gemini-zec-usd");
    gemini.zec_eur = document.getElementById("gemini-zec-eur");
    gemini.xmr_usd = document.getElementById("gemini-xmr-usd");
    gemini.xmr_eur = document.getElementById("gemini-xmr-eur");
    gemini.btc_usd = document.getElementById("gemini-btc-usd");
    gemini.btc_eur = document.getElementById("gemini-btc-eur");
    gemini.eth_usd = document.getElementById("gemini-eth-usd");
    gemini.eth_eur = document.getElementById("gemini-eth-eur");

    gemini.refresh = document.getElementById("refresh-gemini");
    gemini.refresh.addEventListener("click", () => {
        initGeminiWebsocket();
    });

    function initGeminiWebsocket() {
        gemini.url = "wss://api.gemini.com/v1/multimarketdata?symbols=ZECUSD,BTCUSD,ETHUSD&bids=false&offers=false"
        gemini.wsClient = new WebSocket(gemini.url);
        gemini.wsClient.addEventListener("open", () => {
            console.log(`${GEMINI} client ws opened connected`);
            gemini.refresh.style.display = 'none';
            // gemini.wsClient.send(`{
            //     "type": "subscribe",
            //     "subscriptions": [
            //         {
            //         "name": "mark_price",
            //         "symbols": ["ZECUSD", "BTCUSD", "ETHUSD"]
            //         }
            //     ]
            // }`);
        });

        gemini.wsClient.addEventListener("close", () => {
            console.log(`${GEMINI} client is closed`);
            gemini.refresh.style.display = '';
        });
        gemini.wsClient.addEventListener("message", (e) => {
            //console.log(`${GEMINI} client received: ${e.data}`);
            /*
                {
                "type": "mark_price_updates",
                "symbol": "BTCUSD",
                "changes": [
                    {
                    "timestamp": 1673932381478308169,
                    "mark_price": "21154.098",
                    "spot_index": "21175.27333"
                    }
                ]
                }
            */
            if (e.data != null) {
                try {
                    let geminiData = JSON.parse(e.data);

                    if(geminiData == null || geminiData.type !== 'update') {
                    return; 
                    }

                    let tickers = geminiData.events;                    
                    tickers.forEach((ticker, index, arr) => {
                        if (ticker.type !== 'trade') {
                            return;
                        }

                        let priceElement = null;
                        switch(ticker.symbol) {
                            case "ZECUSD":
                                priceElement = gemini.zec_usd;
                                break;
                            case "ZECEUR":
                                priceElement = gemini.zec_eur;
                                break;
                            case "XMRUSD":
                                priceElement = gemini.xmr_usd;
                                break;
                            case "XMREUR":
                                priceElement = gemini.xmr_eur;
                                break;
                            case "BTCUSD":
                                priceElement = gemini.btc_usd;
                                break;
                            case "BTCEUR":
                                priceElement = gemini.btc_eur;
                                break;     
                            case "ETHUSD":
                                priceElement = gemini.eth_usd;
                                break;
                            case "ETHEUR":
                                priceElement = gemini.eth_eur;
                                break;                                                                                                                      
                        }

                        let oldPrice = Number(priceElement.textContent);
                        let newPrice = Number(ticker.price);

                        priceElement.removeAttribute('class');
                        if (oldPrice > newPrice) {
                            priceElement.classList.add("text-color-red");
                        } else if(oldPrice < newPrice) {
                            priceElement.classList.add("text-color-green");
                        }
                        priceElement.innerHTML = newPrice;
                        
                    });
                } catch (exception) {

                }
            }
        });
        gemini.wsClient.addEventListener("error", (e) => {
            log(`${GEMINI} has received error: ${e.data}`);
        });
    }

    initGeminiWebsocket();