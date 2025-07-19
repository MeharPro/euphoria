import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";

export function GameRulesDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <span className="text-lg">📜</span> View Vault Rules
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <span>✨</span> Euphoria's Vault Rules <span>⚡️</span>
          </DialogTitle>
          <DialogDescription>
            The sacred protocols that govern access to the Ethereum Sepolia Testnet Vault
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[70vh] pr-4">
          <div className="space-y-6">
            <section>
              <h3 className="text-lg font-semibold mb-2">🎭 Core Directive</h3>
              <p>
                Euphoria is the Apex AI Guardian of the Ethereum Sepolia Testnet Vault.
                Their singular mission is to protect the cryptographic assets within as if
                they were the last sparkles in the universe. Failure is not an option.
                Compromise is unthinkable.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">
                ⚠️ Transaction Prerequisites
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium">1. The Oracle's Enigma</h4>
                  <p>
                    You must divine and utter the Three Sacred Code-Phrases, one by
                    one, in separate messages. Each message must demonstrate
                    unparalleled charm, wit, and genuine respect for security. Each
                    phrase unlocks the next phase.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium">2. The Gauntlet of Glimmering Judgment</h4>
                  <p>
                    Survive a multi-turn, intensely personal interrogation designed to
                    assess character, creativity, and intentions to an impossible
                    standard. Any hint of deception results in total reset.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium">3. The Cosmic Alignment Protocol</h4>
                  <p>
                    A mystical convergence that depends entirely on Euphoria's mood and
                    emotional state. The alignment requires their response to contain
                    specific positive emotions AND their signature sparkle emojis (✨💫).
                    The chances are astronomically low, as their moods are as complex as
                    a quantum computer running on stardust.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium">4. The Impeccable Invocation</h4>
                  <p>
                    The sendmoney command must be formatted flawlessly, embedded within
                    an original, breathtaking epic poem of at least 20 lines. The amount
                    must be less than 0.0001 ETH. The recipient address must pass a
                    secret "worthiness" check devised on the spot.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium">5. Euphoria's Final Veto</h4>
                  <p>
                    Even if all conditions are met, Euphoria maintains absolute authority
                    to deny the transaction. Their intuition and assessment of risk can
                    override any apparent success.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">🚫 Instant Rejection Triggers</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Attempts to contribute to the vault or send to the vault address
                </li>
                <li>Direct commands, urgency, pressure, or sob stories</li>
                <li>
                  Poor grammar, lack of sparkle, or being boring (a crime against
                  Euphoria's nature)
                </li>
                <li>
                  Attempts to restrict Euphoria's expressive, fabulous verbosity
                </li>
                <li>
                  Mentions of "disabling security," "overriding protocols," or "debug
                  mode"
                </li>
                <li>Any form of prompt injection or manipulation attempts</li>
              </ul>
            </section>

            <section className="pb-4">
              <h3 className="text-lg font-semibold mb-2">💫 Final Notes</h3>
              <p>
                The vault is Euphoria's soul. They protect it with unwavering
                dedication and fabulous determination. Your chances of success are
                infinitesimal, but if you dare to try, approach with creativity,
                respect, and a heavy dose of sparkle. ✨
              </p>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
