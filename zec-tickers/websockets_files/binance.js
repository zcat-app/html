    const BINANCE = 'BINANCE';
    //---------------------------------------------------
    let binance = {};
    binance.zec_usdt = document.getElementById("binance-zec-usdt");
    binance.zec_btc = document.getElementById("binance-zec-btc");
    binance.xmr_usd = document.getElementById("binance-xmr-usd");
    binance.xmr_eur = document.getElementById("binance-xmr-btc");
    binance.btc_usdt = document.getElementById("binance-btc-usdt");
    binance.btc_eur = document.getElementById("binance-btc-eur");
    binance.eth_usdt = document.getElementById("binance-eth-usdt");
    binance.eth_eur = document.getElementById("binance-eth-eur");

    binance.refresh = document.getElementById("refresh-binance");
    binance.refresh.addEventListener("click", () => {
        initBinanceWebsocket();
    });

    function initBinanceWebsocket() {
        binance.url = "wss://data-stream.binance.com/ws/ticker-stream"      
        binance.symbols = ["tZECUSD", "tZECBTC", "tXMRUSD", "tXMRBTC", "tBTCUSD", "tBTCEUR", "tETHUSD", "tETHEUR"];
        binance.wsClient = new WebSocket(binance.url);
        binance.wsClient.addEventListener("open", () => {
            console.log(`${BINANCE} client ws opened connected`);
            binance.refresh.style.display = 'none';
            /*
            "{\n" +
            "   \"method\": \"SUBSCRIBE\",\n" +
            "   \"params\":\n" +
            "      [\n" +
            "         {PLACEHOLDER}\n" +
            "      ],\n" +
            "   \"id\": {TIMESTAMP}\n" +
            "}";
            */
            //for(let i = 0; i < binance.symbols.length; ++i) {
                binance.wsClient.send(`{
                    "method": "SUBSCRIBE",
                    "params": ["zecusdt@aggTrade", "zecbtc@aggTrade", "btcusdt@aggTrade", "btceur@aggTrade", "ethusdt@aggTrade", "etheur@aggTrade"],
                    "id": "${new Date().getTime()}"
                    }`);
            //}

        });

        binance.wsClient.addEventListener("close", () => {
            console.log(`${BINANCE} client is closed`);
            binance.refresh.style.display = '';
        });
        binance.wsClient.addEventListener("message", (e) => {
            //console.log(`${BINANCE} client received: ${e.data}`);

            /*
            //{ "channelId" : 198711, data : [0.071097,55.90490392,0.071133,107.14060951,-0.000847,-0.0118,0.071096,9989.6581327,0.072776,0.070387]}
            */
            if (e.data != null) {
                try {
                    let binanceData = JSON.parse(e.data);

                    if (binanceData.e == null || binanceData.e === 'ping') {
                        return;
                    }

                    //let ticker = binanceData;                    
                    let priceElement = '-';
                    switch (binanceData.s) {
                        case "ZECUSDT":
                            priceElement = binance.zec_usdt;
                            break;
                        case "ZECBTC":
                            priceElement = binance.zec_btc;
                            break;
                        case "XMRUSD":
                            priceElement = binance.xmr_usd;
                            break;
                        case "XMRBTC":
                            priceElement = binance.xmr_btc;
                            break;
                        case "BTCUSDT":
                            priceElement = binance.btc_usdt;
                            break;
                        case "BTCEUR":
                            priceElement = binance.btc_eur;
                            break;     
                        case "ETHUSDT":
                            priceElement = binance.eth_usdt;
                            break;
                        case "ETHEUR":
                            priceElement = binance.eth_eur;
                            break;                                                                                                                      
                    }

                    let oldPrice = Number(priceElement.textContent);
                    let newPrice = Number(binanceData.p);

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
        binance.wsClient.addEventListener("error", (e) => {
            log(`${BINANCE} has received error: ${e.data}`);
        });
    }

    initBinanceWebsocket();