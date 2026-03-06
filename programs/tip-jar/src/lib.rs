use anchor_lang::prelude::*;

declare_id!("9QchsKUa7uZJ1he6oVNFXhrkzcePyS2dPyteVa8YLsh");

#[program]
pub mod tip_jar {
    use super::*;

    pub fn send_tip(ctx: Context<SendTip>, amount: u64) -> Result<()> {
        let transfer = anchor_lang::system_program::Transfer {
            from: ctx.accounts.sender.to_account_info(),
            to: ctx.accounts.receiver.to_account_info(),
        };

        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer,
        );

        anchor_lang::system_program::transfer(cpi_ctx, amount)?;

        msg!("Tip sent! Thank you! 💰");
        Ok(())
    }
}

#[derive(Accounts)]
pub struct SendTip<'info> {
    #[account(mut)]
    pub sender: Signer<'info>,
    #[account(mut)]
    pub receiver: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}