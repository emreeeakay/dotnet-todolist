using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Linq;

namespace deneme.Common.Api
{
    [ApiController]
    [Route("api/[controller]")]
    public abstract class BaseApiController : ControllerBase
    {
        private IMediator? _mediator;

        protected IMediator Mediator => _mediator ??= HttpContext.RequestServices.GetRequiredService<IMediator>();

        protected IActionResult CreateActionResult<T>(ApiResponse<T> response)
        {
            if (response.IsSuccess)
            {
                if (response.Data == null)
                {
                    return NotFound(response);
                }
                return Ok(response);
            }

            // If any error contains "not found", return 404 NotFound instead of 400 BadRequest
            if (response.Errors != null && response.Errors.Any(e => e.Contains("not found", StringComparison.OrdinalIgnoreCase)))
            {
                return NotFound(response);
            }

            return BadRequest(response);
        }

        protected IActionResult CreateActionResult(ApiResponse response)
        {
            if (response.IsSuccess)
            {
                return Ok(response);
            }

            if (response.Errors != null && response.Errors.Any(e => e.Contains("not found", StringComparison.OrdinalIgnoreCase)))
            {
                return NotFound(response);
            }

            return BadRequest(response);
        }
    }
}
