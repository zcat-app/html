    const BITFINEX = 'BITFINEX';
    //---------------------------------------------------
    let bitfinex = {};
    bitfinex.zec_usd = document.getElementById("bitfinex-zec-usd");
    bitfinex.zec_eur = document.getElementById("bitfinex-zec-btc");
    bitfinex.xmr_usd = document.getElementById("bitfinex-xmr-usd");
    bitfinex.xmr_eur = document.getElementById("bitfinex-xmr-btc");
    bitfinex.btc_usd = document.getElementById("bitfinex-btc-usd");
    bitfinex.btc_eur = document.getElementById("bitfinex-btc-eur");
    bitfinex.eth_usd = document.getElementById("bitfinex-eth-usd");
    bitfinex.eth_eur = document.getElementById("bitfinex-eth-eur");

    bitfinex.refresh = document.getElementById("refresh-bitfinex");
    bitfinex.refresh.addEventListener("click", () => {
        initBitfinexWebsocket();
    });

    function initBitfinexWebsocket() {
        bitfinex.url = "wss://api-pub.bitfinex.com/ws/2"
        bitfinex.channelId = {};       
        bitfinex.symbols = ["tZECUSD", "tZECBTC", "tXMRUSD", "tXMRBTC", "tBTCUSD", "tBTCEUR", "tETHUSD", "tETHEUR"];
        bitfinex.wsClient = new WebSocket(bitfinex.url);
        bitfinex.wsClient.addEventListener("open", () => {
            console.log(`${BITFINEX} client ws opened connected`);
            bitfinex.refresh.style.display = 'none';
            /*
            JSON.stringify({ 
                event: 'subscribe', 
                channel: 'ticker', 
                symbol: 'tBTCUSD' 
                })
            */
            for(let i = 0; i < bitfinex.symbols.length; ++i) {
                bitfinex.wsClient.send(`{
                    "event": "subscribe",
                    "channel": "ticker",
                    "symbol": "${bitfinex.symbols[i]}",
                    "pair": "${bitfinex.symbols[i]}"
                    }`);
            }

        });

        bitfinex.wsClient.addEventListener("close", () => {
            console.log(`${BITFINEX} client is closed`);
            bitfinex.refresh.style.display = 'none';
        });
        bitfinex.wsClient.addEventListener("message", (e) => {
            //console.log(`${BITFINEX} client received: ${e.data}`);

            /*
            //{ "channelId" : 198711, data : [0.071097,55.90490392,0.071133,107.14060951,-0.000847,-0.0118,0.071096,9989.6581327,0.072776,0.070387]}
            */
            if (e.data != null) {
                try {
                    let bitfinexData = JSON.parse(e.data);

                    if (bitfinexData.event === 'info') {
                        return;
                    }

                    if (bitfinexData.event === 'subscribed') {
                        bitfinex.channelId[`"${bitfinexData.chanId}"`] = bitfinexData.symbol;
                        return;
                    }

                    if (bitfinexData.length === 2 && bitfinexData[1] === 'hb') {
                        //heartbeat
                        return;
                    }


                    let ticker = bitfinexData[1];                    
                    let priceElement = '-';
                    switch (bitfinex.channelId[`"${bitfinexData[0]}"`]) {
                        case "tZECUSD":
                            priceElement = bitfinex.zec_usd;
                            break;
                        case "tZECBTC":
                            priceElement = bitfinex.zec_btc;
                            break;
                        case "tXMRUSD":
                            priceElement = bitfinex.xmr_usd;
                            break;
                        case "tXMRBTC":
                            priceElement = bitfinex.xmr_btc;
                            break;
                        case "tBTCUSD":
                            priceElement = bitfinex.btc_usd;
                            break;
                        case "tBTCEUR":
                            priceElement = bitfinex.btc_eur;
                            break;     
                        case "tETHUSD":
                            priceElement = bitfinex.eth_usd;
                            break;
                        case "tETHEUR":
                            priceElement = bitfinex.eth_eur;
                            break;                                                                                                                      
                    }

                    let oldPrice = Number(priceElement.textContent);
                    let newPrice = Number(ticker[6]);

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
        bitfinex.wsClient.addEventListener("error", (e) => {
            log(`${BITFINEX} has received error: ${e.data}`);
        });
    }

    initBitfinexWebsocket();